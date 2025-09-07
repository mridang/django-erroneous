import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { sendWebSocketMessage, WEBSOCKET_ACTIONS } from '@/lib/websocket';
import { watchMovieTask } from '@/lib/tasks/watchMediaTasks';

const createSchema = z.object({
    user_id: z.number().int().positive(),
    tmdb_movie_id: z.number().int().positive(),
    name: z.string().min(1),
    poster_image_url: z.string().url(),
    release_date: z.string().datetime().optional().nullable(),
    quality_profile_id: z.number().int().positive().optional().nullable(),
});

type MovieCreateInput = z.infer<typeof createSchema>;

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

    const rows = await prisma.watchMovie.findMany({
        where,
        orderBy: { date_added: 'desc' },
    });
    return NextResponse.json(rows, { status: 200 });
}

export async function POST(request: NextRequest) {
    let parsed: MovieCreateInput;
    try {
        const json = await request.json();
        parsed = createSchema.parse(json);
    } catch {
        return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    const created = await prisma.watchMovie.create({
        data: {
            ...parsed,
            release_date: parsed.release_date ? new Date(parsed.release_date) : null,
        },
    });

    try {
        watchMovieTask(created.id);
    } catch {
        /* ignore */
    }
    sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'MOVIE', created);
    return NextResponse.json(created, { status: 201 });
}
