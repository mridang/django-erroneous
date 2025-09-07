/**
 * @jest-environment node
 */
import { GET } from '../route';
import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => ({
    prisma: {
        watchTVSeason: {
            findMany: jest.fn(),
        },
    },
}));

import { prisma } from '@/lib/prisma';

describe('watch-tv-season collection GET', () => {
    beforeEach(() => jest.clearAllMocks());

    test('GET basic', async () => {
        (prisma.watchTVSeason.findMany as jest.Mock).mockResolvedValueOnce([{ id: 2 }]);
        const r = await GET(new NextRequest('http://x/api/watch-tv-season'));
        expect(r.status).toBe(200);
        expect(await r.json()).toEqual([{ id: 2 }]);
    });

    test('GET with filters', async () => {
        (prisma.watchTVSeason.findMany as jest.Mock).mockResolvedValueOnce([]);
        const r = await GET(
            new NextRequest(
                'http://x/api/watch-tv-season?collected=false&date_updated__gte=2024-01-15T00:00:00Z'
            )
        );
        expect(r.status).toBe(200);
        expect(prisma.watchTVSeason.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: expect.objectContaining({
                    collected: false,
                    date_updated: expect.any(Object),
                }),
            })
        );
    });
});
