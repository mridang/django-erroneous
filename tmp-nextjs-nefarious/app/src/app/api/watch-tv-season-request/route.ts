import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { sendWebSocketMessage, WEBSOCKET_ACTIONS } from '@/lib/websocket';
import { watchTVShowSeasonTask } from '@/lib/tasks/watchMediaTasks';

const createSchema = z.object({
    user_id: z.number().int().positive(),
    watch_tv_show_id: z.number().int().positive(),
    season_number: z.number().int().nonnegative(),
    quality_profile_id: z.number().int().positive().optional().nullable(),
    release_date: z.string().datetime().optional().nullable(),
    collected: z.boolean().optional(),
});

type SeasonRequestCreate = z.infer<typeof createSchema>;

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const collectedParam = searchParams.get('collected');
    const dateUpdatedGte = searchParams.get('date_updated__gte');

    const where: {
        collected?: boolean;
        date_updated?: { gte: Date };
    } = {};

    if (collectedParam === 'true') {
        where.collected = true;
    } else if (collectedParam === 'false') {
        where.collected = false;
    }

    if (dateUpdatedGte) {
        const dt = new Date(dateUpdatedGte);
        if (!isNaN(dt.getTime())) {
            where.date_updated = { gte: dt };
        }
    }

    const rows = await prisma.watchTVSeasonRequest.findMany({
        where,
        orderBy: { date_added: 'desc' },
    });
    return NextResponse.json(rows, { status: 200 });
}

export async function POST(request: NextRequest) {
    let parsed: SeasonRequestCreate;
    try {
        parsed = createSchema.parse(await request.json());
    } catch {
        return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    // Upsert the season request
    const requestRecord = await prisma.watchTVSeasonRequest.upsert({
        where: {
            watch_tv_show_id_season_number: {
                watch_tv_show_id: parsed.watch_tv_show_id,
                season_number: parsed.season_number,
            },
        },
        update: {},
        create: {
            ...parsed,
            release_date: parsed.release_date ? new Date(parsed.release_date) : null,
        },
    });

    // Upsert a matching season
    const season = await prisma.watchTVSeason.upsert({
        where: {
            watch_tv_show_id_season_number: {
                watch_tv_show_id: parsed.watch_tv_show_id,
                season_number: parsed.season_number,
            },
        },
        update: {},
        create: {
            user_id: parsed.user_id,
            watch_tv_show_id: parsed.watch_tv_show_id,
            season_number: parsed.season_number,
            release_date: parsed.release_date ? new Date(parsed.release_date) : null,
        },
    });

    // Remove individual episodes (duplicates) for that season
    const obsoleteEpisodes = await prisma.watchTVEpisode.findMany({
        where: {
            watch_tv_show_id: parsed.watch_tv_show_id,
            season_number: parsed.season_number,
        },
    });

    if (obsoleteEpisodes.length > 0) {
        await prisma.watchTVEpisode.deleteMany({
            where: {
                watch_tv_show_id: parsed.watch_tv_show_id,
                season_number: parsed.season_number,
            },
        });
        for (const ep of obsoleteEpisodes) {
            sendWebSocketMessage(WEBSOCKET_ACTIONS.REMOVED, 'TV_EPISODE', ep);
        }
    }

    try {
        watchTVShowSeasonTask(season.id);
    } catch {
        /* ignore */
    }

    sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'TV_SEASON_REQUEST', requestRecord);
    sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'TV_SEASON', season);

    return NextResponse.json({ season_request: requestRecord, season }, { status: 201 });
}
