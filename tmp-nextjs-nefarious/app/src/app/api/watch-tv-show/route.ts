// src/app/api/watch-tv-show/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { sendWebSocketMessage, WEBSOCKET_ACTIONS } from '@/lib/websocket';

const createSchema = z.object({
    user_id: z.number().int().positive(),
    tmdb_show_id: z.number().int().positive(),
    name: z.string().min(1),
    poster_image_url: z.string().url(),
    release_date: z.string().datetime().optional().nullable(),
    quality_profile_id: z.number().int().positive().optional().nullable(),
    auto_watch: z.boolean().optional(),
});
type ShowCreateInput = z.infer<typeof createSchema>;

export async function GET() {
    // Behavior unchanged: just list by name
    const shows = await prisma.watchTVShow.findMany({
        orderBy: { name: 'asc' },
    });
    return NextResponse.json(shows, { status: 200 });
}

export async function POST(request: NextRequest) {
    let parsed: ShowCreateInput;
    try {
        parsed = createSchema.parse(await request.json());
    } catch {
        return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    const created = await prisma.watchTVShow.create({
        data: {
            ...parsed,
            release_date: parsed.release_date ? new Date(parsed.release_date) : null,
            auto_watch_date_updated: parsed.auto_watch ? new Date() : null,
            // We do NOT touch collected/date_added/etc. – they default silently
        },
    });

    sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'TV_SHOW', created);
    return NextResponse.json(created, { status: 201 });
}
