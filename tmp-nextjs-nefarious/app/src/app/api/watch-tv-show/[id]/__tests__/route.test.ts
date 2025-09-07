/**
 * @jest-environment node
 */
import { GET, PATCH, PUT, DELETE } from '../route';
import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => ({
    prisma: {
        watchTVShow: {
            findUnique: jest.fn(),
            update: jest.fn().mockResolvedValue({ id: 1 }),
            delete: jest.fn(),
        },
        watchTVSeason: {
            findMany: jest.fn().mockResolvedValue([{ id: 10 }]),
            deleteMany: jest.fn(),
        },
        watchTVEpisode: {
            findMany: jest.fn().mockResolvedValue([{ id: 20 }]),
            deleteMany: jest.fn(),
        },
        watchTVSeasonRequest: {
            findMany: jest.fn().mockResolvedValue([{ id: 30 }]),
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

const showFind = prisma.watchTVShow.findUnique as jest.Mock;
const showUpdate = prisma.watchTVShow.update as jest.Mock;
const showDelete = prisma.watchTVShow.delete as jest.Mock;

function req(url: string, method: string, body?: any) {
    return new NextRequest(url, {
        method,
        body: body ? JSON.stringify(body) : undefined,
        headers: { 'Content-Type': 'application/json' },
    });
}

describe('watch-tv-show item', () => {
    beforeEach(() => jest.clearAllMocks());

    it('GET 404', async () => {
        showFind.mockResolvedValueOnce(null);
        const r = await GET({} as any, { params: { id: '2' } });
        expect(r.status).toBe(404);
    });

    it('PATCH toggles auto_watch sets date', async () => {
        showFind.mockResolvedValueOnce({ id: 1, auto_watch: false });
        const r = await PATCH(req('http://x/api/watch-tv-show/1', 'PATCH', { auto_watch: true }), {
            params: { id: '1' },
        });
        expect(r.status).toBe(200);
        expect(showUpdate).toHaveBeenCalled();
    });

    it('PUT 404', async () => {
        showFind.mockResolvedValueOnce(null);
        const r = await PUT(
            req('http://x/api/watch-tv-show/5', 'PUT', {
                user_id: 1,
                tmdb_show_id: 5,
                name: 'S',
                poster_image_url: 'https://x/p.jpg',
            }),
            { params: { id: '5' } }
        );
        expect(r.status).toBe(404);
    });

    it('DELETE cascade', async () => {
        showFind.mockResolvedValueOnce({ id: 1 });
        showDelete.mockResolvedValueOnce({});
        const r = await DELETE({} as any, { params: { id: '1' } });
        expect(r.status).toBe(204);
        expect(prisma.watchTVEpisode.deleteMany).toHaveBeenCalled();
    });
});
