// src/app/api/watch-movie/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { sendWebSocketMessage, WEBSOCKET_ACTIONS } from '@/lib/websocket';
import { watchMovieTask } from '@/lib/tasks/watchMediaTasks';

const baseFields = {
    user_id: z.number().int().positive(),
    tmdb_movie_id: z.number().int().positive(),
    name: z.string().min(1),
    poster_image_url: z.string().url(),
    release_date: z.string().datetime().nullable().optional(),
    quality_profile_id: z.number().int().positive().nullable().optional(),
};

const putSchema = z.object(baseFields); // all required for PUT (except nullable)
const patchSchema = z.object({
    user_id: baseFields.user_id.optional(),
    tmdb_movie_id: baseFields.tmdb_movie_id.optional(),
    name: baseFields.name.optional(),
    poster_image_url: baseFields.poster_image_url.optional(),
    release_date: baseFields.release_date,
    quality_profile_id: baseFields.quality_profile_id,
});

type MoviePutInput = z.infer<typeof putSchema>;
type MoviePatchInput = z.infer<typeof patchSchema>;

function parseId(raw: string): number | null {
    const id = Number(raw);
    return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
    const id = parseId(params.id);
    if (!id) {
        return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }
    const row = await prisma.watchMovie.findUnique({ where: { id } });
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

    const existing = await prisma.watchMovie.findUnique({ where: { id } });
    if (!existing) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }

    let payload: MoviePatchInput;
    try {
        payload = patchSchema.parse(await request.json());
    } catch {
        return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    const data: Record<string, unknown> = { ...payload };
    if (payload.release_date !== undefined) {
        data.release_date = payload.release_date ? new Date(payload.release_date) : null;
    }

    const updated = await prisma.watchMovie.update({ where: { id }, data });
    // mirror Django: trigger task on update
    try {
        watchMovieTask(updated.id);
    } catch {
        /* ignore */
    }
    sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'MOVIE', updated);
    return NextResponse.json(updated, { status: 200 });
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
    const id = parseId(params.id);
    if (!id) {
        return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }

    let payload: MoviePutInput;
    try {
        payload = putSchema.parse(await request.json());
    } catch {
        return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    const exists = await prisma.watchMovie.findUnique({ where: { id } });
    if (!exists) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }

    const data = {
        ...payload,
        release_date: payload.release_date ? new Date(payload.release_date) : null,
    };
    const updated = await prisma.watchMovie.update({ where: { id }, data });
    try {
        watchMovieTask(updated.id);
    } catch {
        /* ignore */
    }
    sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'MOVIE', updated);
    return NextResponse.json(updated, { status: 200 });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
    const id = parseId(params.id);
    if (!id) {
        return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }
    const existing = await prisma.watchMovie.findUnique({ where: { id } });
    if (!existing) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }
    await prisma.watchMovie.delete({ where: { id } });
    sendWebSocketMessage(WEBSOCKET_ACTIONS.REMOVED, 'MOVIE', existing);
    return new NextResponse(null, { status: 204 });
}
