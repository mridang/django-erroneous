/**
 * @jest-environment node
 */
import { GET, POST } from '../route';
import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => ({
    prisma: {
        watchMovie: { findMany: jest.fn(), create: jest.fn() },
    },
}));
jest.mock('@/lib/tasks/watchMediaTasks', () => ({ watchMovieTask: jest.fn() }));
jest.mock('@/lib/websocket', () => ({
    sendWebSocketMessage: jest.fn(),
    WEBSOCKET_ACTIONS: { UPDATED: 'UPDATED' },
}));

import { prisma } from '@/lib/prisma';

const findMany = prisma.watchMovie.findMany as jest.Mock;
const create = prisma.watchMovie.create as jest.Mock;

describe('GET /api/watch-movie', () => {
    it('filters collected=true', async () => {
        findMany.mockResolvedValueOnce([{ id: 1 }]);
        const res = await GET(new NextRequest('http://x/api/watch-movie?collected=true'));
        expect(res.status).toBe(200);
        expect(findMany).toHaveBeenCalledWith({
            where: { collected: true },
            orderBy: { date_added: 'desc' },
        });
    });
});

describe('POST /api/watch-movie', () => {
    function req(body: any) {
        return new NextRequest('http://x/api/watch-movie', {
            method: 'POST',
            body: JSON.stringify(body),
            headers: { 'Content-Type': 'application/json' },
        });
    }
    it('201 success', async () => {
        create.mockResolvedValueOnce({ id: 5 });
        const res = await POST(
            req({
                user_id: 1,
                tmdb_movie_id: 100,
                name: 'Movie',
                poster_image_url: 'https://x/y.jpg',
            })
        );
        expect(res.status).toBe(201);
    });
    it('400 invalid', async () => {
        const res = await POST(req({}));
        expect(res.status).toBe(400);
    });
});
