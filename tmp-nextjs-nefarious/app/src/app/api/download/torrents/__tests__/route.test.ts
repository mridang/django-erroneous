/**
 * @jest-environment node
 */
import { POST } from '../route';
import { NextRequest } from 'next/server';

jest.mock('@/lib/settings/getSettings', () => ({
    getSettings: jest.fn().mockResolvedValue({}),
}));
jest.mock('@/lib/services/transmission', () => ({
    getTransmissionClient: jest.fn().mockReturnValue({
        addTorrent: jest.fn().mockResolvedValue({ hashString: 'h123', name: 'example.torrent' }),
    }),
}));
jest.mock('@/lib/prisma', () => ({
    prisma: {
        watchMovie: { create: jest.fn().mockResolvedValue({ id: 9 }) },
        watchTVShow: {
            findUnique: jest.fn().mockResolvedValue(null),
            create: jest.fn().mockResolvedValue({ id: 1, tmdb_show_id: 22 }),
        },
        watchTVEpisode: { create: jest.fn() },
        watchTVSeasonRequest: { upsert: jest.fn().mockResolvedValue({ id: 2 }) },
        watchTVSeason: {
            findUnique: jest.fn().mockResolvedValue(null),
            create: jest.fn().mockResolvedValue({ id: 3 }),
            update: jest.fn(),
        },
    },
}));
jest.mock('@/lib/websocket', () => ({
    sendWebSocketMessage: jest.fn(),
    WEBSOCKET_ACTIONS: { UPDATED: 'UPDATED' },
}));

function req(body: any) {
    return new NextRequest('http://x/api/download/torrents', {
        method: 'POST',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' },
    });
}

describe('POST /api/download/torrents', () => {
    it('400 invalid payload', async () => {
        const r = await POST(req({}));
        expect(r.status).toBe(400);
    });
    it('400 missing season for tv', async () => {
        const r = await POST(
            req({
                user_id: 1,
                media_type: 'tv',
                tmdb_media: { id: 22 },
                torrent: { Link: 'https://x/m.torrent' },
            })
        );
        expect(r.status).toBe(400);
    });
    it('movie success', async () => {
        const r = await POST(
            req({
                user_id: 1,
                media_type: 'movie',
                tmdb_media: { id: 50 },
                torrent: { Link: 'https://x/m.torrent' },
            })
        );
        expect(r.status).toBe(200);
    });
    it('tv season success', async () => {
        const r = await POST(
            req({
                user_id: 1,
                media_type: 'tv',
                tmdb_media: { id: 22 },
                torrent: { Link: 'https://x/s.torrent' },
                season_number: 1,
            })
        );
        expect(r.status).toBe(200);
    });
});
