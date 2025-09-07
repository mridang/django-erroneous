/**
 * @jest-environment node
 */
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { sendWebSocketMessage, WEBSOCKET_ACTIONS } from '@/lib/websocket';

const profileSchema = z.object({
    name: z.string(),
    quality: z.string(),
    min_size_gb: z.number().optional().nullable(),
    max_size_gb: z.number().optional().nullable(),
    require_hdr: z.boolean().optional().nullable(),
    require_five_point_one: z.boolean().optional().nullable(),
});

export async function POST(request: NextRequest) {
    try {
        const data = profileSchema.parse(await request.json());
        const profile = await prisma.qualityProfile.create({ data });
        sendWebSocketMessage(WEBSOCKET_ACTIONS.UPDATED, 'QUALITY_PROFILE', profile);

        return NextResponse.json(profile, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }
}

export async function GET() {
    const profiles = await prisma.qualityProfile.findMany();
    return NextResponse.json(profiles);
}
