// src/app/api/watch-tv-season/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { sendWebSocketMessage, WEBSOCKET_ACTIONS } from '@/lib/websocket';

const putSchema = z.object({
    user_id: z.number().int().positive(),
    watch_tv_show_id: z.number().int().positive(),
    season_number: z.number().int().nonnegative(),
    release_date: z.string().datetime().nullable().optional(),
    collected: z.boolean().optional(), // optional for PUT because Django's season lacks explicit mandatory collected flag
});
const patchSchema = putSchema.partial();

type SeasonPut = z.infer<typeof putSchema>;
type SeasonPatch = z.infer<typeof patchSchema>;

function parseId(raw: string): number | null {
    const id = Number(raw);
    return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
    const id = parseId(params.id);
    if (!id) {
        return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }
    const row = await prisma.watchTVSeason.findUnique({ where: { id } });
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
    const existing = await prisma.watchTVSeason.findUnique({ where: { id } });
    if (!existing) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }

    let payload: SeasonPatch;
    try {
        payload = patchSchema.parse(await request.json());
    } catch {
        return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    const data: Record<string, unknown> = { ...payload };
    if (payload.release_date !== undefined) {
        data.release_date = payload.release_date ? new Date(payload.release_date) : null;
    }

    const updated = await prisma.watchTVSeason.update({ where: { id }, data });
    sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'TV_SEASON', updated);
    return NextResponse.json(updated, { status: 200 });
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
    const id = parseId(params.id);
    if (!id) {
        return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }
    const existing = await prisma.watchTVSeason.findUnique({ where: { id } });
    if (!existing) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }

    let payload: SeasonPut;
    try {
        payload = putSchema.parse(await request.json());
    } catch {
        return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    const data = {
        ...payload,
        release_date: payload.release_date ? new Date(payload.release_date) : null,
    };
    const updated = await prisma.watchTVSeason.update({ where: { id }, data });
    sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'TV_SEASON', updated);
    return NextResponse.json(updated, { status: 200 });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
    const id = parseId(params.id);
    if (!id) {
        return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }
    const existing = await prisma.watchTVSeason.findUnique({ where: { id } });
    if (!existing) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }

    const { watch_tv_show_id, season_number } = existing;

    const episodes = await prisma.watchTVEpisode.findMany({
        where: { watch_tv_show_id, season_number },
    });
    const seasonRequest = await prisma.watchTVSeasonRequest.findUnique({
        where: {
            watch_tv_show_id_season_number: { watch_tv_show_id, season_number },
        },
    });

    await prisma.$transaction([
        prisma.watchTVEpisode.deleteMany({ where: { watch_tv_show_id, season_number } }),
        prisma.watchTVSeason.delete({ where: { id } }),
        prisma.watchTVSeasonRequest.deleteMany({ where: { watch_tv_show_id, season_number } }),
    ]);

    for (const ep of episodes) {
        sendWebSocketMessage(WEBSOCKET_ACTIONS.REMOVED, 'TV_EPISODE', ep);
    }
    if (seasonRequest) {
        sendWebSocketMessage(WEBSOCKET_ACTIONS.REMOVED, 'TV_SEASON_REQUEST', seasonRequest);
    }
    sendWebSocketMessage(WEBSOCKET_ACTIONS.REMOVED, 'TV_SEASON', existing);
    return new NextResponse(null, { status: 204 });
}
