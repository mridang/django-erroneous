/**
 * @jest-environment node
 */
import { GET, PATCH, PUT, DELETE } from '../route';
import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => ({
    prisma: {
        watchMovie: {
            findUnique: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
        },
    },
}));
jest.mock('@/lib/tasks/watchMediaTasks', () => ({ watchMovieTask: jest.fn() }));
jest.mock('@/lib/websocket', () => ({
    sendWebSocketMessage: jest.fn(),
    WEBSOCKET_ACTIONS: { UPDATED: 'UPDATED', REMOVED: 'REMOVED' },
}));

import { prisma } from '@/lib/prisma';

const findUnique = prisma.watchMovie.findUnique as jest.Mock;
const update = prisma.watchMovie.update as jest.Mock;
const del = prisma.watchMovie.delete as jest.Mock;

function req(url: string, method: string, body?: any) {
    return new NextRequest(url, {
        method,
        body: body ? JSON.stringify(body) : undefined,
        headers: { 'Content-Type': 'application/json' },
    });
}

describe('watch-movie item', () => {
    beforeEach(() => jest.clearAllMocks());

    it('GET 400 invalid id', async () => {
        const res = await GET({} as any, { params: { id: 'abc' } });
        expect(res.status).toBe(400);
    });

    it('GET 404', async () => {
        findUnique.mockResolvedValueOnce(null);
        const res = await GET({} as any, { params: { id: '99' } });
        expect(res.status).toBe(404);
    });

    it('PATCH success', async () => {
        findUnique.mockResolvedValueOnce({ id: 1 });
        update.mockResolvedValueOnce({ id: 1, name: 'New' });
        const res = await PATCH(req('http://x/api/watch-movie/1', 'PATCH', { name: 'New' }), {
            params: { id: '1' },
        });
        expect(res.status).toBe(200);
        expect(update).toHaveBeenCalled();
    });

    it('PUT 404', async () => {
        findUnique.mockResolvedValueOnce(null);
        const res = await PUT(
            req('http://x/api/watch-movie/2', 'PUT', {
                user_id: 1,
                tmdb_movie_id: 20,
                name: 'X',
                poster_image_url: 'https://x/x.jpg',
            }),
            { params: { id: '2' } }
        );
        expect(res.status).toBe(404);
    });

    it('DELETE success', async () => {
        findUnique.mockResolvedValueOnce({ id: 1 });
        del.mockResolvedValueOnce({});
        const res = await DELETE({} as any, { params: { id: '1' } });
        expect(res.status).toBe(204);
    });
});
