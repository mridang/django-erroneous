// src/app/api/watch-tv-episode/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { sendWebSocketMessage, WEBSOCKET_ACTIONS } from '@/lib/websocket';
import { watchTVEpisodeTask } from '@/lib/tasks/watchMediaTasks';

const putSchema = z.object({
    user_id: z.number().int().positive(),
    watch_tv_show_id: z.number().int().positive(),
    tmdb_episode_id: z.number().int().positive(),
    season_number: z.number().int().nonnegative(),
    episode_number: z.number().int().nonnegative(),
    release_date: z.string().datetime().nullable().optional(),
    collected: z.boolean().optional(),
});
const patchSchema = putSchema.partial();

type EpisodePut = z.infer<typeof putSchema>;
type EpisodePatch = z.infer<typeof patchSchema>;

function parseId(raw: string): number | null {
    const id = Number(raw);
    return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
    const id = parseId(params.id);
    if (!id) {
        return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }
    const row = await prisma.watchTVEpisode.findUnique({ where: { id } });
    if (!row) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }
    return NextResponse.json(row, { status: 200 });
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
    const id = parseId(params.id);
    if (!id) {
        return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }
    const existing = await prisma.watchTVEpisode.findUnique({ where: { id } });
    if (!existing) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }

    let payload: EpisodePatch;
    try {
        payload = patchSchema.parse(await request.json());
    } catch {
        return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    const data: Record<string, unknown> = { ...payload };
    if (payload.release_date !== undefined) {
        data.release_date = payload.release_date ? new Date(payload.release_date) : null;
    }

    const updated = await prisma.watchTVEpisode.update({ where: { id }, data });
    // optional: requeue task only if tmdb id changed; simple approach: always
    try {
        watchTVEpisodeTask(updated.id);
    } catch {
        /* ignore */
    }
    sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'TV_EPISODE', updated);
    return NextResponse.json(updated, { status: 200 });
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
    const id = parseId(params.id);
    if (!id) {
        return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }
    const existing = await prisma.watchTVEpisode.findUnique({ where: { id } });
    if (!existing) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }

    let payload: EpisodePut;
    try {
        payload = putSchema.parse(await request.json());
    } catch {
        return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    const data = {
        ...payload,
        release_date: payload.release_date ? new Date(payload.release_date) : null,
    };
    const updated = await prisma.watchTVEpisode.update({ where: { id }, data });
    try {
        watchTVEpisodeTask(updated.id);
    } catch {
        /* ignore */
    }
    sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'TV_EPISODE', updated);
    return NextResponse.json(updated, { status: 200 });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
    const id = parseId(params.id);
    if (!id) {
        return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }
    const existing = await prisma.watchTVEpisode.findUnique({ where: { id } });
    if (!existing) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }
    await prisma.watchTVEpisode.delete({ where: { id } });
    sendWebSocketMessage(WEBSOCKET_ACTIONS.REMOVED, 'TV_EPISODE', existing);
    return new NextResponse(null, { status: 204 });
}
