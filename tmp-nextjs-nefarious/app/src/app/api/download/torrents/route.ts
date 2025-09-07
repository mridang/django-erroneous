import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings/getSettings';
import {addTorrent, getTransmissionClient} from '@/lib/services/transmission';
import { sendWebSocketMessage, WEBSOCKET_ACTIONS } from '@/lib/websocket';

const SEARCH_MEDIA_TYPE_MOVIE = 'movie';
const SEARCH_MEDIA_TYPE_TV = 'tv';

const payloadSchema = z.object({
    media_type: z
        .enum([SEARCH_MEDIA_TYPE_MOVIE, SEARCH_MEDIA_TYPE_TV])
        .default(SEARCH_MEDIA_TYPE_TV),
    tmdb_media: z.object({ id: z.number().int().positive() }),
    torrent: z.object({
        MagnetUri: z.string().url().optional(),
        Link: z.string().url().optional(),
    }),
    season_number: z.number().int().positive().optional(),
    episode_number: z.number().int().positive().optional(),
    user_id: z.number().int().positive(),
});

export async function POST(req: NextRequest) {
    let parsed: z.infer<typeof payloadSchema>;
    try {
        parsed = payloadSchema.parse(await req.json());
    } catch {
        return NextResponse.json({ success: false, error: 'Invalid payload' }, { status: 400 });
    }

    const torrentUrl = parsed.torrent.MagnetUri || parsed.torrent.Link;
    if (!torrentUrl) {
        return NextResponse.json(
            { success: false, error: 'Missing torrent link' },
            { status: 400 }
        );
    }

    // TV validations
    if (parsed.media_type === SEARCH_MEDIA_TYPE_TV && !parsed.season_number) {
        return NextResponse.json(
            { success: false, error: 'Missing season_number' },
            { status: 400 }
        );
    }

    const settings = await getSettings();
    const transmission = getTransmissionClient(settings);

    let torrentAdded;
    try {
        torrentAdded = await addTorrent(transmission, torrentUrl);
    } catch {
        return NextResponse.json(
            { success: false, error: 'Failed adding torrent' },
            { status: 500 }
        );
    }

    if (parsed.media_type === SEARCH_MEDIA_TYPE_MOVIE) {
        // Upsert Movie by tmdb_movie_id if you want uniqueness, Django creates new only if not exists:
        const movie = await prisma.watchMovie.create({
            data: {
                user_id: parsed.user_id,
                tmdb_movie_id: parsed.tmdb_media.id,
                name: '', // fill from TMDB externally if needed
                poster_image_url: '',
                transmission_torrent_hash: torrentAdded.hashString || null,
                transmission_torrent_name: torrentAdded.name || null,
            },
        });

        sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'MOVIE', movie);

        return NextResponse.json({
            success: true,
            watch_movie: movie,
        });
    }

    // TV logic
    // Ensure TV show exists (unique by tmdb_show_id)
    let tvShow = await prisma.watchTVShow.findUnique({
        where: { tmdb_show_id: parsed.tmdb_media.id },
    });
    if (!tvShow) {
        tvShow = await prisma.watchTVShow.create({
            data: {
                user_id: parsed.user_id,
                tmdb_show_id: parsed.tmdb_media.id,
                name: '',
                poster_image_url: '',
            },
        });
        sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'TV_SHOW', tvShow);
    }

    // Episode download vs whole season
    if (parsed.episode_number) {
        const episode = await prisma.watchTVEpisode.create({
            data: {
                user_id: parsed.user_id,
                watch_tv_show_id: tvShow.id,
                tmdb_episode_id: parsed.tmdb_media.id * 10_000_000 + parsed.episode_number, // placeholder unique; replace with real TMDB ep id if you fetch it
                season_number: parsed.season_number!,
                episode_number: parsed.episode_number,
                transmission_torrent_hash: torrentAdded.hashString || null,
                transmission_torrent_name: torrentAdded.name || null,
            },
        });

        sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'TV_EPISODE', episode);
        return NextResponse.json({
            success: true,
            watch_tv_episode: episode,
            watch_tv_show: tvShow,
        });
    }

    // Whole season
    // Season request (collected true like Django direct torrent)
    const seasonRequest = await prisma.watchTVSeasonRequest.upsert({
        where: {
            watch_tv_show_id_season_number: {
                watch_tv_show_id: tvShow.id,
                season_number: parsed.season_number!,
            },
        },
        update: { collected: true },
        create: {
            user_id: parsed.user_id,
            watch_tv_show_id: tvShow.id,
            season_number: parsed.season_number!,
            collected: true,
        },
    });

    // Season proper (new each time if not existing)
    let season = await prisma.watchTVSeason.findUnique({
        where: {
            watch_tv_show_id_season_number: {
                watch_tv_show_id: tvShow.id,
                season_number: parsed.season_number!,
            },
        },
    });
    if (!season) {
        season = await prisma.watchTVSeason.create({
            data: {
                user_id: parsed.user_id,
                watch_tv_show_id: tvShow.id,
                season_number: parsed.season_number!,
                transmission_torrent_hash: torrentAdded.hashString || null,
                transmission_torrent_name: torrentAdded.name || null,
            },
        });
    } else if (!season.transmission_torrent_hash) {
        await prisma.watchTVSeason.update({
            where: {
                watch_tv_show_id_season_number: {
                    watch_tv_show_id: tvShow.id,
                    season_number: parsed.season_number!,
                },
            },
            data: {
                transmission_torrent_hash: torrentAdded.hashString || null,
                transmission_torrent_name: torrentAdded.name || null,
            },
        });
    }

    sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'TV_SEASON_REQUEST', seasonRequest);
    sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'TV_SEASON', season);
    return NextResponse.json({
        success: true,
        watch_tv_season_request: seasonRequest,
        watch_tv_show: tvShow,
    });
}
