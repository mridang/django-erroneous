import {
    WatchProcessorBase,
    WatchTVEpisodeWithShow,
    WatchTVSeasonWithShow,
} from './base-processor';
import { prisma } from '@/lib/prisma';
import { TVParser } from '@/lib/parsers/tv-parser';
import { ParserBase } from '@/lib/parsers/base-parser';
import { SEARCH_MEDIA_TYPE_MOVIE, SEARCH_MEDIA_TYPE_TV } from '@/lib/services/jackett';

export class WatchTVEpisodeProcessor extends WatchProcessorBase<WatchTVEpisodeWithShow> {
    protected mediaType: typeof SEARCH_MEDIA_TYPE_MOVIE | typeof SEARCH_MEDIA_TYPE_TV =
        SEARCH_MEDIA_TYPE_TV;

    static async create(id: number): Promise<WatchTVEpisodeProcessor> {
        const ep = await prisma.watchTVEpisode.findUnique({
            where: { id },
            include: {
                watch_tv_show: { include: { quality_profile: true } },
            },
        });
        if (!ep) {
            throw new Error(`WatchTVEpisode id=${id} not found`);
        }
        return new WatchTVEpisodeProcessor(ep);
    }

    protected getParser(title: string): ParserBase {
        return new TVParser(title);
    }

    protected getSearchQueries(): string[] {
        const s = String(this.watchMedia.season_number).padStart(2, '0');
        const e = String(this.watchMedia.episode_number).padStart(2, '0');
        const showName = this.watchMedia.watch_tv_show.name;
        return [showName, `${showName} S${s}E${e}`];
    }

    protected isTitleMatch(parser: ParserBase): boolean {
        return parser.isMatch(
            this.watchMedia.watch_tv_show.name,
            this.watchMedia.season_number,
            this.watchMedia.episode_number
        );
    }

    protected getDownloadDir(basePath: string): string {
        const unprocessed = process.env.UNPROCESSED_PATH || '.nefarious-unprocessed-downloads';
        return `${basePath}/${unprocessed}/${this.settings.transmission_tv_download_dir}`;
    }
}

/* ------------------------------------------------------------------ */
/*                        TV Season Processor                         */

/* ------------------------------------------------------------------ */

/**
 * Processor for a *full season* request.
 */
export class WatchTVSeasonProcessor extends WatchProcessorBase<WatchTVSeasonWithShow> {
    protected mediaType: typeof SEARCH_MEDIA_TYPE_MOVIE | typeof SEARCH_MEDIA_TYPE_TV =
        SEARCH_MEDIA_TYPE_TV;

    static async create(id: number): Promise<WatchTVSeasonProcessor> {
        const season = await prisma.watchTVSeason.findUnique({
            where: { id },
            include: {
                watch_tv_show: { include: { quality_profile: true } },
            },
        });
        if (!season) {
            throw new Error(`WatchTVSeason id=${id} not found`);
        }
        return new WatchTVSeasonProcessor(season);
    }

    protected getParser(title: string): ParserBase {
        return new TVParser(title);
    }

    protected getSearchQueries(): string[] {
        return [this.watchMedia.watch_tv_show.name];
    }

    protected isTitleMatch(parser: ParserBase): boolean {
        return parser.isMatch(this.watchMedia.watch_tv_show.name, this.watchMedia.season_number);
    }

    protected getDownloadDir(basePath: string): string {
        const unprocessed = process.env.UNPROCESSED_PATH || '.nefarious-unprocessed-downloads';
        return `${basePath}/${unprocessed}/${this.settings.transmission_tv_download_dir}`;
    }
}
