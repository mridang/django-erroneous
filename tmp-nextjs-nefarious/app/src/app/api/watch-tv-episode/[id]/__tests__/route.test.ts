/**
 * @jest-environment node
 */
import { GET, PATCH, PUT, DELETE } from '../route';
import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => ({
    prisma: {
        watchTVEpisode: {
            findUnique: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
        },
    },
}));
jest.mock('@/lib/tasks/watchMediaTasks', () => ({
    watchTVEpisodeTask: jest.fn(),
}));
jest.mock('@/lib/websocket', () => ({
    sendWebSocketMessage: jest.fn(),
    WEBSOCKET_ACTIONS: { UPDATED: 'UPDATED', REMOVED: 'REMOVED' },
}));

import { prisma } from '@/lib/prisma';

const mkReq = (method: string, body?: any) =>
    new NextRequest('http://x/api/watch-tv-episode/1', {
        method,
        body: body ? JSON.stringify(body) : undefined,
        headers: { 'Content-Type': 'application/json' },
    });

describe('watch-tv-episode item', () => {
    beforeEach(() => jest.clearAllMocks());

    test('GET 400 invalid id', async () => {
        const r = await GET({} as any, { params: { id: 'bad' } });
        expect(r.status).toBe(400);
    });

    test('GET 404', async () => {
        (prisma.watchTVEpisode.findUnique as jest.Mock).mockResolvedValueOnce(null);
        const r = await GET({} as any, { params: { id: '2' } });
        expect(r.status).toBe(404);
    });

    test('GET 200', async () => {
        (prisma.watchTVEpisode.findUnique as jest.Mock).mockResolvedValueOnce({ id: 1 });
        const r = await GET({} as any, { params: { id: '1' } });
        expect(r.status).toBe(200);
    });

    test('PATCH 404', async () => {
        (prisma.watchTVEpisode.findUnique as jest.Mock).mockResolvedValueOnce(null);
        const r = await PATCH(mkReq('PATCH', {}), { params: { id: '1' } });
        expect(r.status).toBe(404);
    });

    test('PATCH 400 invalid body', async () => {
        (prisma.watchTVEpisode.findUnique as jest.Mock).mockResolvedValueOnce({ id: 1 });
        const r = await PATCH(mkReq('PATCH', { season_number: 'bad' }), { params: { id: '1' } });
        expect(r.status).toBe(400);
    });

    test('PATCH 200 success', async () => {
        (prisma.watchTVEpisode.findUnique as jest.Mock).mockResolvedValueOnce({ id: 1 });
        (prisma.watchTVEpisode.update as jest.Mock).mockResolvedValueOnce({
            id: 1,
            collected: true,
        });
        const r = await PATCH(mkReq('PATCH', { collected: true }), { params: { id: '1' } });
        expect(r.status).toBe(200);
    });

    test('PUT 404', async () => {
        (prisma.watchTVEpisode.findUnique as jest.Mock).mockResolvedValueOnce(null);
        const r = await PUT(mkReq('PUT', {}), { params: { id: '1' } });
        expect(r.status).toBe(404);
    });

    test('PUT 400 invalid', async () => {
        (prisma.watchTVEpisode.findUnique as jest.Mock).mockResolvedValueOnce({ id: 1 });
        const r = await PUT(mkReq('PUT', { user_id: 1 }), { params: { id: '1' } });
        expect(r.status).toBe(400);
    });

    test('PUT 200 success', async () => {
        (prisma.watchTVEpisode.findUnique as jest.Mock).mockResolvedValueOnce({ id: 1 });
        (prisma.watchTVEpisode.update as jest.Mock).mockResolvedValueOnce({ id: 1 });
        const r = await PUT(
            mkReq('PUT', {
                user_id: 1,
                watch_tv_show_id: 9,
                tmdb_episode_id: 555,
                season_number: 2,
                episode_number: 8,
            }),
            { params: { id: '1' } }
        );
        expect(r.status).toBe(200);
    });

    test('DELETE 404', async () => {
        (prisma.watchTVEpisode.findUnique as jest.Mock).mockResolvedValueOnce(null);
        const r = await DELETE({} as any, { params: { id: '1' } });
        expect(r.status).toBe(404);
    });

    test('DELETE 204', async () => {
        (prisma.watchTVEpisode.findUnique as jest.Mock).mockResolvedValueOnce({ id: 1 });
        (prisma.watchTVEpisode.delete as jest.Mock).mockResolvedValueOnce({});
        const r = await DELETE({} as any, { params: { id: '1' } });
        expect(r.status).toBe(204);
    });
});
