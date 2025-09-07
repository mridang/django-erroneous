// src/app/api/watch-tv-show/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { sendWebSocketMessage, WEBSOCKET_ACTIONS } from '@/lib/websocket';

const baseFields = {
    user_id: z.number().int().positive(),
    tmdb_show_id: z.number().int().positive(),
    name: z.string().min(1),
    poster_image_url: z.string().url(),
    release_date: z.string().datetime().nullable().optional(),
    quality_profile_id: z.number().int().positive().nullable().optional(),
    auto_watch: z.boolean().optional(),
};

const putSchema = z.object(baseFields);
const patchSchema = z.object({
    user_id: baseFields.user_id.optional(),
    tmdb_show_id: baseFields.tmdb_show_id.optional(),
    name: baseFields.name.optional(),
    poster_image_url: baseFields.poster_image_url.optional(),
    release_date: baseFields.release_date,
    quality_profile_id: baseFields.quality_profile_id,
    auto_watch: baseFields.auto_watch,
});

type ShowPutInput = z.infer<typeof putSchema>;
type ShowPatchInput = z.infer<typeof patchSchema>;

function parseId(raw: string): number | null {
    const id = Number(raw);
    return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
	const resolvedParams = await params;
    const id = parseId(resolvedParams.id);
    if (!id) {
        return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }
    const row = await prisma.watchTVShow.findUnique({ where: { id } });
    if (!row) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }
    return NextResponse.json(row, { status: 200 });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
	const resolvedParams = await params;
    const id = parseId(resolvedParams.id);
    if (!id) {
        return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }

    const existing = await prisma.watchTVShow.findUnique({ where: { id } });
    if (!existing) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }

    let payload: ShowPatchInput;
    try {
        payload = patchSchema.parse(await request.json());
    } catch {
        return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    const data: Record<string, unknown> = { ...payload };

    if (payload.release_date !== undefined) {
        data.release_date = payload.release_date ? new Date(payload.release_date) : null;
    }

    if (payload.auto_watch && !existing.auto_watch) {
        data.auto_watch_date_updated = new Date();
    }

    const updated = await prisma.watchTVShow.update({ where: { id }, data });
    sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'TV_SHOW', updated);
    return NextResponse.json(updated, { status: 200 });
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
	
    const id = parseId(params.id);
    if (!id) {
        return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }

    const existing = await prisma.watchTVShow.findUnique({ where: { id } });
    if (!existing) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }

    let payload: ShowPutInput;
    try {
        payload = putSchema.parse(await request.json());
    } catch {
        return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    const transitioningToAuto = payload.auto_watch && !existing.auto_watch;

    const data = {
        ...payload,
        release_date: payload.release_date ? new Date(payload.release_date) : null,
        auto_watch_date_updated: transitioningToAuto
            ? new Date()
            : existing.auto_watch_date_updated,
    };

    const updated = await prisma.watchTVShow.update({ where: { id }, data });
    sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'TV_SHOW', updated);
    return NextResponse.json(updated, { status: 200 });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
    const id = parseId(params.id);
    if (!id) {
        return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }

    const existing = await prisma.watchTVShow.findUnique({ where: { id } });
    if (!existing) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }

    // Fetch children for websocket notifications
    const [seasons, episodes, requests] = await Promise.all([
        prisma.watchTVSeason.findMany({ where: { watch_tv_show_id: id } }),
        prisma.watchTVEpisode.findMany({ where: { watch_tv_show_id: id } }),
        prisma.watchTVSeasonRequest.findMany({ where: { watch_tv_show_id: id } }),
    ]);

    // Notify children
    for (const s of seasons) {
        sendWebSocketMessage(WEBSOCKET_ACTIONS.REMOVED, 'TV_SEASON', s);
    }
    for (const e of episodes) {
        sendWebSocketMessage(WEBSOCKET_ACTIONS.REMOVED, 'TV_EPISODE', e);
    }
    for (const r of requests) {
        sendWebSocketMessage(WEBSOCKET_ACTIONS.REMOVED, 'TV_SEASON_REQUEST', r);
    }

    await prisma.$transaction([
        prisma.watchTVEpisode.deleteMany({ where: { watch_tv_show_id: id } }),
        prisma.watchTVSeason.deleteMany({ where: { watch_tv_show_id: id } }),
        prisma.watchTVSeasonRequest.deleteMany({ where: { watch_tv_show_id: id } }),
        prisma.watchTVShow.delete({ where: { id } }),
    ]);

    sendWebSocketMessage(WEBSOCKET_ACTIONS.REMOVED, 'TV_SHOW', existing);
    return new NextResponse(null, { status: 204 });
}
