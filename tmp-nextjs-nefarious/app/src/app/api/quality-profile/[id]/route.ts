import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { sendWebSocketMessage, WEBSOCKET_ACTIONS } from '@/lib/websocket';

const baseSchema = z.object({
    name: z.string().min(1),
    quality: z.string().min(1),
    min_size_gb: z.number().positive().nullable().optional(),
    max_size_gb: z.number().positive().nullable().optional(),
    require_hdr: z.boolean().nullable().optional(),
    require_five_point_one: z.boolean().nullable().optional(),
});

// PATCH: any subset
const patchSchema = baseSchema.partial();
// PUT: full replacement
const putSchema = baseSchema;

function parseId(raw: string): number | null {
    const n = Number(raw);
    return Number.isInteger(n) && n > 0 ? n : null;
}

function invalidIdResponse() {
    return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
}

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
    const id = parseId(params.id);
    if (!id) {
        return invalidIdResponse();
    }

    const row = await prisma.qualityProfile.findUnique({ where: { id } });
    if (!row) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }
    return NextResponse.json(row, { status: 200 });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
    const id = parseId(params.id);
    if (!id) {
        return invalidIdResponse();
    }

    try {
        const deleted = await prisma.qualityProfile.delete({ where: { id } });
        sendWebSocketMessage(WEBSOCKET_ACTIONS.REMOVED, 'QUALITY_PROFILE', deleted);
        return NextResponse.json({ id: deleted.id }, { status: 200 });
    } catch (e: any) {
        if (e?.code === 'P2025') {
            return NextResponse.json({ error: 'Not Found' }, { status: 404 });
        }
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
    const id = parseId(params.id);
    if (!id) {
        return invalidIdResponse();
    }

    let data: z.infer<typeof patchSchema>;
    try {
        data = patchSchema.parse(await req.json());
    } catch {
        return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    try {
        const updated = await prisma.qualityProfile.update({ where: { id }, data });
        sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'QUALITY_PROFILE', updated);
        return NextResponse.json(updated, { status: 200 });
    } catch (e: any) {
        if (e?.code === 'P2025') {
            return NextResponse.json({ error: 'Not Found' }, { status: 404 });
        }
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
    const id = parseId(params.id);
    if (!id) {
        return invalidIdResponse();
    }

    let data: z.infer<typeof putSchema>;
    try {
        data = putSchema.parse(await req.json());
    } catch {
        return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    try {
        const updated = await prisma.qualityProfile.update({ where: { id }, data });
        sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'QUALITY_PROFILE', updated);
        return NextResponse.json(updated, { status: 200 });
    } catch (e: any) {
        if (e?.code === 'P2025') {
            return NextResponse.json({ error: 'Not Found' }, { status: 404 });
        }
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
