/**
 * @jest-environment node
 */
import { GET, PATCH, PUT, DELETE } from '../route';
import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => ({
    prisma: {
        watchTVSeason: {
            findUnique: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
        },
        watchTVEpisode: {
            findMany: jest.fn(),
            deleteMany: jest.fn(),
        },
        watchTVSeasonRequest: {
            findUnique: jest.fn(),
            deleteMany: jest.fn(),
        },
        $transaction: jest.fn(async (ops: any[]) => {
            // Each element in ops is already a promise (because the route
            // invokes prisma.model.action() producing a Promise).
            // Await them to simulate real behavior.
            return Promise.all(ops);
        }),
    },
}));
jest.mock('@/lib/websocket', () => ({
    sendWebSocketMessage: jest.fn(),
    WEBSOCKET_ACTIONS: { UPDATED: 'UPDATED', REMOVED: 'REMOVED' },
}));

import { prisma } from '@/lib/prisma';

const makeReq = (method: string, body?: any) =>
    new NextRequest('http://x/api/watch-tv-season/1', {
        method,
        body: body ? JSON.stringify(body) : undefined,
        headers: { 'Content-Type': 'application/json' },
    });

describe('watch-tv-season item', () => {
    beforeEach(() => jest.clearAllMocks());

    test('GET 400', async () => {
        const r = await GET({} as any, { params: { id: 'x' } });
        expect(r.status).toBe(400);
    });

    test('GET 404', async () => {
        (prisma.watchTVSeason.findUnique as jest.Mock).mockResolvedValueOnce(null);
        const r = await GET({} as any, { params: { id: '9' } });
        expect(r.status).toBe(404);
    });

    test('GET 200', async () => {
        (prisma.watchTVSeason.findUnique as jest.Mock).mockResolvedValueOnce({ id: 1 });
        const r = await GET({} as any, { params: { id: '1' } });
        expect(r.status).toBe(200);
    });

    test('PATCH 404', async () => {
        (prisma.watchTVSeason.findUnique as jest.Mock).mockResolvedValueOnce(null);
        const r = await PATCH(makeReq('PATCH', {}), { params: { id: '1' } });
        expect(r.status).toBe(404);
    });

    test('PATCH 400 invalid data', async () => {
        (prisma.watchTVSeason.findUnique as jest.Mock).mockResolvedValueOnce({ id: 1 });
        const r = await PATCH(makeReq('PATCH', { season_number: 'bad' }), { params: { id: '1' } });
        expect(r.status).toBe(400);
    });

    test('PATCH 200 success', async () => {
        (prisma.watchTVSeason.findUnique as jest.Mock).mockResolvedValueOnce({ id: 1 });
        (prisma.watchTVSeason.update as jest.Mock).mockResolvedValueOnce({
            id: 1,
            collected: true,
        });
        const r = await PATCH(makeReq('PATCH', { collected: true }), { params: { id: '1' } });
        expect(r.status).toBe(200);
    });

    test('PUT 404', async () => {
        (prisma.watchTVSeason.findUnique as jest.Mock).mockResolvedValueOnce(null);
        const r = await PUT(makeReq('PUT', {}), { params: { id: '1' } });
        expect(r.status).toBe(404);
    });

    test('PUT 400 invalid', async () => {
        (prisma.watchTVSeason.findUnique as jest.Mock).mockResolvedValueOnce({ id: 1 });
        const r = await PUT(makeReq('PUT', { user_id: 1 }), { params: { id: '1' } });
        expect(r.status).toBe(400);
    });

    test('PUT 200 success', async () => {
        (prisma.watchTVSeason.findUnique as jest.Mock).mockResolvedValueOnce({ id: 1 });
        (prisma.watchTVSeason.update as jest.Mock).mockResolvedValueOnce({ id: 1 });
        const payload = {
            user_id: 2,
            watch_tv_show_id: 5,
            season_number: 3,
        };
        const r = await PUT(makeReq('PUT', payload), { params: { id: '1' } });
        expect(r.status).toBe(200);
    });

    test('DELETE 404', async () => {
        (prisma.watchTVSeason.findUnique as jest.Mock).mockResolvedValueOnce(null);
        const r = await DELETE({} as any, { params: { id: '1' } });
        expect(r.status).toBe(404);
    });

    test('DELETE 204 cascade episodes + request', async () => {
        (prisma.watchTVSeason.findUnique as jest.Mock).mockResolvedValueOnce({
            id: 1,
            watch_tv_show_id: 10,
            season_number: 2,
        });
        (prisma.watchTVEpisode.findMany as jest.Mock).mockResolvedValueOnce([{ id: 9 }]);
        (prisma.watchTVSeasonRequest.findUnique as jest.Mock).mockResolvedValueOnce({ id: 50 });
        const r = await DELETE({} as any, { params: { id: '1' } });
        expect(r.status).toBe(204);
        expect(prisma.watchTVEpisode.deleteMany).toHaveBeenCalled();
    });
});
