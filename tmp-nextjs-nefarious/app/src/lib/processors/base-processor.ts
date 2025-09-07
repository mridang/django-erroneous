/**
 * @file base-processor.ts
 * Core torrent acquisition pipeline for movies / TV media.
 * Mirrors the Python implementation (watch processors) with strict
 * TypeScript typing and Prisma integration.
 */

import { Prisma, QualityProfile, WatchTVEpisode, WatchTVSeason } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { Transmission } from '@ctrl/transmission';
import { getTransmissionClient } from '@/lib/services/transmission';
import {
    SEARCH_MEDIA_TYPE_MOVIE,
    SEARCH_MEDIA_TYPE_TV,
    searchTorrents,
} from '@/lib/services/jackett';
import { swapJackettHost, traceTorrentUrl } from '@/lib/utils';
import { ParserBase } from '@/lib/parsers/base-parser';
import { getProfileByName, Profile } from '@/lib/quality';

/* ------------------------------------------------------------------ */
/*                             Type Models                             */
/* ------------------------------------------------------------------ */

/**
 * Settings including default quality profile relations (needed by logic).
 */
export type SettingsWithProfiles = Prisma.NefariousSettingsGetPayload<{
    include: { quality_profile_movies: true; quality_profile_tv: true };
}>;

/**
 * WatchMovie including optional custom quality profile relation.
 */
export type WatchMovieWithProfile = Prisma.WatchMovieGetPayload<{
    include: { quality_profile: true };
}>;

/**
 * TV Show (needed via TV media relations).
 */
export type WatchTVShowWithProfile = Prisma.WatchTVShowGetPayload<{
    include: { quality_profile: true };
}>;

/**
 * A TV Season plus TV Show relation & (optional) show quality profile.
 */
export type WatchTVSeasonWithShow = WatchTVSeason & {
    watch_tv_show: WatchTVShowWithProfile;
};

/**
 * A TV Episode plus TV Show relation & (optional) show quality profile.
 */
export type WatchTVEpisodeWithShow = WatchTVEpisode & {
    watch_tv_show: WatchTVShowWithProfile;
};

/**
 * Union for any media the processors can handle.
 */
export type AnyWatchMedia = WatchMovieWithProfile | WatchTVSeasonWithShow | WatchTVEpisodeWithShow;

/* ------------------------------------------------------------------ */
/*                        Jackett Search Result                        */

/* ------------------------------------------------------------------ */

/**
 * Raw Jackett result (subset of fields we actively use).
 */
export interface JackettResult {
    Title: string;
    Size: number;
    Seeders: number;
    MagnetUri?: string;
    Link: string;
}

/**
 * Jackett result enriched with resolved torrent/magnet url.
 */
export interface EnrichedJackettResult extends JackettResult {
    torrent_url: string;
}

/* ------------------------------------------------------------------ */
/*                       Transmission Add Result                       */

/* ------------------------------------------------------------------ */

/**
 * Minimal shape of Transmission "torrent-added" / "torrent-duplicate".
 */
interface TransmissionTorrentAdded {
    id: number;
    hashString: string;
    name: string;
}

interface TransmissionAddResponse {
    arguments: {
        'torrent-added'?: TransmissionTorrentAdded;
        'torrent-duplicate'?: TransmissionTorrentAdded;
    };
    result: string;
}

/* ------------------------------------------------------------------ */
/*                        Type Guard Utilities                         */

/* ------------------------------------------------------------------ */

function isMovie(media: AnyWatchMedia): media is WatchMovieWithProfile {
    return 'tmdb_movie_id' in media;
}

function isTVEpisode(media: AnyWatchMedia): media is WatchTVEpisodeWithShow {
    return 'episode_number' in media && 'season_number' in media && 'tmdb_episode_id' in media;
}

function isTVSeason(media: AnyWatchMedia): media is WatchTVSeasonWithShow {
    return (
        'season_number' in media &&
        !('episode_number' in media) &&
        !('tmdb_movie_id' in media) &&
        !('tmdb_episode_id' in media)
    );
}

/* ------------------------------------------------------------------ */
/*                           Base Processor                            */

/* ------------------------------------------------------------------ */

/**
 * Generic torrent acquisition processor, abstracted over media type.
 * Child classes provide parser, search queries, and matching logic.
 */
export abstract class WatchProcessorBase<T extends AnyWatchMedia> {
    protected settings!: SettingsWithProfiles;
    protected transmission!: Transmission;
    protected watchMedia: T;

    constructor(media: T) {
        this.watchMedia = media;
    }

    /** 'movie' | 'tv' - used to select Jackett categories. */
    protected abstract mediaType: typeof SEARCH_MEDIA_TYPE_MOVIE | typeof SEARCH_MEDIA_TYPE_TV;

    /** Construct a parser for a given Torrent title. */
    protected abstract getParser(title: string): ParserBase;

    /** List of search queries (Jackett). */
    protected abstract getSearchQueries(): string[];

    /**
     * Domain-specific parser match (title/year or title/season/episode).
     */
    protected abstract isTitleMatch(parser: ParserBase): boolean;

    /**
     * Compute final Transmission download dir given base session dir.
     */
    protected abstract getDownloadDir(basePath: string): string;

    /* --------------------------- Initialization --------------------------- */

    /**
     * Fetch settings (+ relations) & instantiate Transmission client.
     */
    protected async init(): Promise<void> {
        const s = await prisma.nefariousSettings.findFirst({
            include: {
                quality_profile_movies: true,
                quality_profile_tv: true,
            },
        });
        if (!s) {
            throw new Error('NefariousSettings not found');
        }
        this.settings = s;
        this.transmission = getTransmissionClient(s);
    }

    /* ----------------------- Quality Profile Logic ----------------------- */

    /**
     * Get effective quality profile (media-specific override or default).
     */
    protected getQualityProfile(): QualityProfile {
        if (isMovie(this.watchMedia)) {
            return this.watchMedia.quality_profile ?? this.settings.quality_profile_movies;
        }
        // TV (episode or season): falls back to default TV profile.
        return this.watchMedia.watch_tv_show.quality_profile ?? this.settings.quality_profile_tv;
    }

    /* ----------------------------- Entry Point --------------------------- */

    /**
     * Orchestrates the fetch / match / add / update process.
     *
     * @returns true if a torrent was successfully added & started.
     */
    public async fetch(): Promise<boolean> {
        await this.init();

        const mediaName = this.getDisplayName();
        console.log(`Processing watch request: ${mediaName}`);

        // Skip if release date is in the future.
        if (this.watchMedia.release_date && this.watchMedia.release_date > new Date()) {
            console.log(
                `Skipping search for "${mediaName}" not released yet (${this.watchMedia.release_date})`
            );
            await this.setAttemptDate(); // still record attempt
            return false;
        }

        const queries = this.getSearchQueries();
        const rawResultsArrays = await Promise.all(
            queries.map((q) => searchTorrents(q, this.mediaType, this.settings))
        );
        const allResults: JackettResult[] = rawResultsArrays.flat();

        const qualityProfile = this.getQualityProfile();
        const profile: Profile | undefined = getProfileByName(qualityProfile.quality);
        if (!profile) {
            console.error(`Unknown quality profile name: "${qualityProfile.quality}"`);
            await this.setAttemptDate();
            return false;
        }

        // Filter + enrich (obtain torrent_url).
        const valid = await this.filterAndEnrich(allResults, profile, qualityProfile);

        if (valid.length === 0) {
            console.log(`No valid results for ${mediaName}`);
            await this.setAttemptDate();
            return false;
        }

        // Sort by seeders descending (mirrors Python best_result logic).
        valid.sort((a, b) => b.Seeders - a.Seeders);

        // Try each candidate until success.
        for (const result of valid) {
            const ok = await this.tryAddTorrent(result);
            if (ok) {
                await this.setAttemptDate();
                return true;
            }
        }

        await this.setAttemptDate();
        return false;
    }

    /* ------------------------- Candidate Filtering ----------------------- */

    /**
     * Filter raw Jackett results against parsing / size / quality rules and
     * enrich each with a resolved torrent URL.
     */
    private async filterAndEnrich(
        results: JackettResult[],
        profile: Profile,
        qp: QualityProfile
    ): Promise<EnrichedJackettResult[]> {
        const enriched: EnrichedJackettResult[] = [];

        for (const r of results) {
            const parser = this.getParser(r.Title);
            if (!parser.match) {
                continue;
            }

            if (!this.isTitleMatch(parser)) {
                continue;
            }
            if (!parser.isQualityMatch(profile)) {
                continue;
            }

            const sizeGb = r.Size / 1024 ** 3;
            if (qp.min_size_gb != null && sizeGb < qp.min_size_gb) {
                continue;
            }
            if (qp.max_size_gb != null && sizeGb > qp.max_size_gb) {
                continue;
            }

            if (!parser.isHardcodedSubsMatch(this.settings.allow_hardcoded_subs)) {
                continue;
            }

            // (Optional) HDR / 5.1 requirements if you later port them from Python:
            if (qp.require_hdr && !parser.match.hdr) {
                continue;
            }
            if (qp.require_five_point_one && !parser.match.five_point_one) {
                continue;
            }

            // Resolve torrent URL (magnet or traced download link).
            try {
                const torrent_url =
                    r.MagnetUri || (await traceTorrentUrl(swapJackettHost(r.Link, this.settings)));
                enriched.push({ ...r, torrent_url });
            } catch (e) {
                console.log(
                    `Trace torrent url failed for "${r.Title}" – skipping. Error:`,
                    (e as Error).message
                );
            }
        }
        return enriched;
    }

    /* ---------------------- Transmission Add Handling -------------------- */

    private async tryAddTorrent(result: EnrichedJackettResult): Promise<boolean> {
        try {
            const session = await this.transmission.getSession();
            const baseDir =
                (session as any).arguments?.['download-dir'] ?? (session as any)['download-dir'];
            const downloadDir = this.getDownloadDir(baseDir);

            const added = (await this.transmission.addMagnet(result.torrent_url, {
                'download-dir': downloadDir,
                paused: true,
            })) as unknown as TransmissionAddResponse;

            const addedArgs =
                added.arguments['torrent-added'] || added.arguments['torrent-duplicate'];

            if (!addedArgs) {
                throw new Error('Transmission add response missing expected keys');
            }

            const { id, hashString, name } = addedArgs;
            if (hashString == null || id == null) {
                throw new Error('Transmission did not return id/hash');
            }

            // Blacklist check.
            const blacklisted = await prisma.torrentBlacklist.findUnique({
                where: { hash: hashString },
            });
            if (blacklisted) {
                console.log(`BLACKLISTED torrent "${name}" (${hashString}) – removing & next.`);
                await this.transmission.removeTorrent([id], true);
                return false;
            }

            console.log(
                `Added torrent "${name}" with ${result.Seeders} seeders (hash=${hashString})`
            );

            // Resume / start.
            await this.transmission.resumeTorrent([id]);

            // Persist torrent info on media.
            await this.saveTorrentDetails(hashString, name);

            return true;
        } catch (err) {
            console.error(`Failed adding torrent "${result.Title}":`, (err as Error).message);
            return false;
        }
    }

    /* ---------------------------- Persistence ---------------------------- */

    private async saveTorrentDetails(hash: string, name: string): Promise<void> {
        if (isMovie(this.watchMedia)) {
            await prisma.watchMovie.update({
                where: { id: this.watchMedia.id },
                data: {
                    transmission_torrent_hash: hash,
                    transmission_torrent_name: name,
                },
            });
            return;
        }
        if (isTVEpisode(this.watchMedia)) {
            await prisma.watchTVEpisode.update({
                where: { id: this.watchMedia.id },
                data: {
                    transmission_torrent_hash: hash,
                    transmission_torrent_name: name,
                },
            });
            return;
        }
        if (isTVSeason(this.watchMedia)) {
            await prisma.watchTVSeason.update({
                where: { id: this.watchMedia.id },
                data: {
                    transmission_torrent_hash: hash,
                    transmission_torrent_name: name,
                },
            });
        }
    }

    private async setAttemptDate(): Promise<void> {
        const date = new Date();
        if (isMovie(this.watchMedia)) {
            await prisma.watchMovie.update({
                where: { id: this.watchMedia.id },
                data: { last_attempt_date: date },
            });
            return;
        }
        if (isTVEpisode(this.watchMedia)) {
            await prisma.watchTVEpisode.update({
                where: { id: this.watchMedia.id },
                data: { last_attempt_date: date },
            });
            return;
        }
        if (isTVSeason(this.watchMedia)) {
            await prisma.watchTVSeason.update({
                where: { id: this.watchMedia.id },
                data: { last_attempt_date: date },
            });
        }
    }

    /* --------------------------- Helper Display -------------------------- */

    private getDisplayName(): string {
        if (isMovie(this.watchMedia)) {
            return this.watchMedia.name;
        }
        // Show name always on nested relation
        return this.watchMedia.watch_tv_show.name;
    }
}
