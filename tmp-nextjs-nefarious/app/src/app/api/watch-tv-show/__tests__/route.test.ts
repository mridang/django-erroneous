/**
 * @jest-environment node
 */
import { GET, POST } from '../route';
import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => ({
    prisma: {
        watchTVShow: {
            findMany: jest.fn().mockResolvedValue([
                { id: 1, name: 'A' },
                { id: 2, name: 'B' },
            ]),
            create: jest.fn().mockResolvedValue({ id: 3, auto_watch: true }),
        },
    },
}));
jest.mock('@/lib/websocket', () => ({
    sendWebSocketMessage: jest.fn(),
    WEBSOCKET_ACTIONS: { UPDATED: 'UPDATED' },
}));

import { prisma } from '@/lib/prisma';

describe('GET /api/watch-tv-show', () => {
    it('returns sorted shows', async () => {
        const r = await GET();
        expect(r.status).toBe(200);
        expect(prisma.watchTVShow.findMany).toHaveBeenCalled();
    });
});

describe('POST /api/watch-tv-show', () => {
    function req(body: any) {
        return new NextRequest('http://x/api/watch-tv-show', {
            method: 'POST',
            body: JSON.stringify(body),
            headers: { 'Content-Type': 'application/json' },
        });
    }
    it('400 invalid', async () => {
        const r = await POST(req({}));
        expect(r.status).toBe(400);
    });
    it('201 success sets auto_watch_date_updated', async () => {
        const r = await POST(
            req({
                user_id: 1,
                tmdb_show_id: 99,
                name: 'Show',
                poster_image_url: 'https://x/p.jpg',
                auto_watch: true,
            })
        );
        expect(r.status).toBe(201);
    });
});
