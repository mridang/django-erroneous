/**
 * @jest-environment node
 */
import { GET, PATCH, PUT, DELETE } from '../route';
import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => ({
    prisma: {
        watchTVSeasonRequest: {
            findUnique: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
        },
        watchTVSeason: {
            findUnique: jest.fn(),
            deleteMany: jest.fn(),
        },
        watchTVEpisode: {
            findMany: jest.fn(),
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
    new NextRequest('http://x/api/watch-tv-season-request/1', {
        method,
        body: body ? JSON.stringify(body) : undefined,
        headers: { 'Content-Type': 'application/json' },
    });

describe('watch-tv-season-request item', () => {
    beforeEach(() => jest.clearAllMocks());

    test('GET 400 invalid id', async () => {
        const r = await GET({} as any, { params: { id: 'abc' } });
        expect(r.status).toBe(400);
    });

    test('GET 404', async () => {
        (prisma.watchTVSeasonRequest.findUnique as jest.Mock).mockResolvedValueOnce(null);
        const r = await GET({} as any, { params: { id: '5' } });
        expect(r.status).toBe(404);
    });

    test('GET 200', async () => {
        (prisma.watchTVSeasonRequest.findUnique as jest.Mock).mockResolvedValueOnce({ id: 1 });
        const r = await GET({} as any, { params: { id: '1' } });
        expect(r.status).toBe(200);
    });

    test('PATCH 404', async () => {
        (prisma.watchTVSeasonRequest.findUnique as jest.Mock).mockResolvedValueOnce(null);
        const r = await PATCH(makeReq('PATCH', {}), { params: { id: '1' } });
        expect(r.status).toBe(404);
    });

    test('PATCH 400 invalid body', async () => {
        (prisma.watchTVSeasonRequest.findUnique as jest.Mock).mockResolvedValueOnce({ id: 1 });
        const r = await PATCH(makeReq('PATCH', { season_number: 'bad' }), { params: { id: '1' } });
        expect(r.status).toBe(400);
    });

    test('PATCH 200 success', async () => {
        (prisma.watchTVSeasonRequest.findUnique as jest.Mock).mockResolvedValueOnce({ id: 1 });
        (prisma.watchTVSeasonRequest.update as jest.Mock).mockResolvedValueOnce({
            id: 1,
            collected: true,
        });
        const r = await PATCH(makeReq('PATCH', { collected: true }), { params: { id: '1' } });
        expect(r.status).toBe(200);
    });

    test('PUT 404', async () => {
        (prisma.watchTVSeasonRequest.findUnique as jest.Mock).mockResolvedValueOnce(null);
        const r = await PUT(makeReq('PUT', {}), { params: { id: '1' } });
        expect(r.status).toBe(404);
    });

    test('PUT 400 invalid', async () => {
        (prisma.watchTVSeasonRequest.findUnique as jest.Mock).mockResolvedValueOnce({ id: 1 });
        const r = await PUT(makeReq('PUT', { collected: true }), { params: { id: '1' } });
        expect(r.status).toBe(400);
    });

    test('PUT 200 success', async () => {
        (prisma.watchTVSeasonRequest.findUnique as jest.Mock).mockResolvedValueOnce({ id: 1 });
        (prisma.watchTVSeasonRequest.update as jest.Mock).mockResolvedValueOnce({ id: 1 });
        const r = await PUT(
            makeReq('PUT', {
                user_id: 2,
                watch_tv_show_id: 9,
                season_number: 3,
            }),
            { params: { id: '1' } }
        );
        expect(r.status).toBe(200);
    });

    test('DELETE 404', async () => {
        (prisma.watchTVSeasonRequest.findUnique as jest.Mock).mockResolvedValueOnce(null);
        const r = await DELETE({} as any, { params: { id: '1' } });
        expect(r.status).toBe(404);
    });

    test('DELETE 204 success cascades', async () => {
        (prisma.watchTVSeasonRequest.findUnique as jest.Mock).mockResolvedValueOnce({
            id: 1,
            watch_tv_show_id: 99,
            season_number: 4,
        });
        (prisma.watchTVSeason.findUnique as jest.Mock).mockResolvedValueOnce({ id: 55 });
        (prisma.watchTVEpisode.findMany as jest.Mock).mockResolvedValueOnce([{ id: 77 }]);
        const r = await DELETE({} as any, { params: { id: '1' } });
        expect(r.status).toBe(204);
        expect(prisma.watchTVEpisode.deleteMany).toHaveBeenCalled();
        expect(prisma.watchTVSeason.deleteMany).toHaveBeenCalled();
    });
});
