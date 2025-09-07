/**
 * @jest-environment node
 */
import { GET, POST } from '../route';
import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => ({
    prisma: {
        watchTVSeasonRequest: {
            findMany: jest.fn(),
            upsert: jest.fn(),
        },
        watchTVSeason: {
            upsert: jest.fn(),
        },
        watchTVEpisode: {
            findMany: jest.fn(),
            deleteMany: jest.fn(),
        },
    },
}));
jest.mock('@/lib/tasks/watchMediaTasks', () => ({
    watchTVShowSeasonTask: jest.fn(),
}));
jest.mock('@/lib/websocket', () => ({
    sendWebSocketMessage: jest.fn(),
    WEBSOCKET_ACTIONS: { UPDATED: 'UPDATED', REMOVED: 'REMOVED' },
}));

import { prisma } from '@/lib/prisma';

const req = (url: string, method = 'GET', body?: any) =>
    new NextRequest(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
    });

describe('watch-tv-season-request collection', () => {
    beforeEach(() => jest.clearAllMocks());

    test('GET empty list', async () => {
        (prisma.watchTVSeasonRequest.findMany as jest.Mock).mockResolvedValueOnce([]);
        const r = await GET(req('http://x/api/watch-tv-season-request'));
        expect(r.status).toBe(200);
        expect(await r.json()).toEqual([]);
    });

    test('GET with filters', async () => {
        (prisma.watchTVSeasonRequest.findMany as jest.Mock).mockResolvedValueOnce([{ id: 1 }]);
        const r = await GET(
            req('http://x/api/watch-tv-season-request?collected=true&date_updated__gte=2024-01-01')
        );
        expect(r.status).toBe(200);
        expect(prisma.watchTVSeasonRequest.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: expect.objectContaining({
                    collected: true,
                    date_updated: expect.any(Object),
                }),
            })
        );
    });

    test('POST 400 invalid body', async () => {
        const r = await POST(req('http://x/api/watch-tv-season-request', 'POST', {}));
        expect(r.status).toBe(400);
    });

    test('POST creates season request & season, removes episodes', async () => {
        (prisma.watchTVSeasonRequest.upsert as jest.Mock).mockResolvedValueOnce({ id: 10 });
        (prisma.watchTVSeason.upsert as jest.Mock).mockResolvedValueOnce({ id: 99 });
        (prisma.watchTVEpisode.findMany as jest.Mock).mockResolvedValueOnce([{ id: 5 }, { id: 6 }]);
        const r = await POST(
            req('http://x/api/watch-tv-season-request', 'POST', {
                user_id: 1,
                watch_tv_show_id: 7,
                season_number: 2,
            })
        );
        expect(r.status).toBe(201);
        const body = await r.json();
        expect(body.season_request.id).toBe(10);
        expect(prisma.watchTVEpisode.deleteMany).toHaveBeenCalled();
    });
});
