/**
 * @jest-environment node
 */
import { GET, POST } from '../route';
import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => ({
    prisma: {
        watchTVEpisode: {
            findMany: jest.fn(),
            create: jest.fn(),
        },
    },
}));
jest.mock('@/lib/tasks/watchMediaTasks', () => ({
    watchTVEpisodeTask: jest.fn(),
}));
jest.mock('@/lib/websocket', () => ({
    sendWebSocketMessage: jest.fn(),
    WEBSOCKET_ACTIONS: { UPDATED: 'UPDATED' },
}));

import { prisma } from '@/lib/prisma';

const request = (url: string, method = 'GET', body?: any) =>
    new NextRequest(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
    });

describe('watch-tv-episode collection', () => {
    beforeEach(() => jest.clearAllMocks());

    test('GET list basic', async () => {
        (prisma.watchTVEpisode.findMany as jest.Mock).mockResolvedValueOnce([{ id: 1 }]);
        const r = await GET(request('http://x/api/watch-tv-episode'));
        expect(r.status).toBe(200);
        expect(await r.json()).toEqual([{ id: 1 }]);
    });

    test('GET with filters', async () => {
        (prisma.watchTVEpisode.findMany as jest.Mock).mockResolvedValueOnce([]);
        await GET(
            request(
                'http://x/api/watch-tv-episode?collected=false&date_updated__gte=2024-02-01T00:00:00Z'
            )
        );
        expect(prisma.watchTVEpisode.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: expect.objectContaining({
                    collected: false,
                    date_updated: expect.any(Object),
                }),
            })
        );
    });

    test('POST 400 invalid', async () => {
        const r = await POST(request('http://x/api/watch-tv-episode', 'POST', {}));
        expect(r.status).toBe(400);
    });

    test('POST 201 success', async () => {
        (prisma.watchTVEpisode.create as jest.Mock).mockResolvedValueOnce({ id: 10 });
        const r = await POST(
            request('http://x/api/watch-tv-episode', 'POST', {
                user_id: 1,
                watch_tv_show_id: 2,
                tmdb_episode_id: 12345,
                season_number: 1,
                episode_number: 3,
            })
        );
        expect(r.status).toBe(201);
    });
});
