// src/app/api/watch-tv-season/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const collectedParam = searchParams.get('collected');
    const dateUpdatedGte = searchParams.get('date_updated__gte');

    const where: {
        collected?: boolean;
        date_updated?: { gte: Date };
    } = {};

    if (collectedParam) {
        const v = collectedParam.toLowerCase();
        if (['true', '1'].includes(v)) {
            where.collected = true;
        } else if (['false', '0'].includes(v)) {
            where.collected = false;
        }
    }
    if (dateUpdatedGte) {
        const dt = new Date(dateUpdatedGte);
        if (!isNaN(dt.getTime())) {
            where.date_updated = { gte: dt };
        }
    }

    const rows = await prisma.watchTVSeason.findMany({
        where,
        orderBy: { date_added: 'desc' },
    });
    return NextResponse.json(rows, { status: 200 });
}
