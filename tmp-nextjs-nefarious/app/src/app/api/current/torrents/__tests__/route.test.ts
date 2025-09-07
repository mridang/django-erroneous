/**
 * @jest-environment node
 */
import { GET } from '../route';
import { NextRequest } from 'next/server';

jest.mock('@/lib/settings/getSettings', () => ({
    getSettings: jest.fn().mockResolvedValue({ transmission_host: 't', transmission_port: 9091 }),
}));
jest.mock('@/lib/services/transmission', () => ({
    getTransmissionClient: jest.fn().mockReturnValue({
        getTorrent: jest.fn().mockResolvedValue({ hashString: 'abc', name: 'file.mkv' }),
    }),
}));
jest.mock('@/lib/prisma', () => ({
    prisma: {
        watchMovie: {
            findMany: jest.fn().mockResolvedValue([{ id: 1, transmission_torrent_hash: 'abc' }]),
        },
        watchTVEpisode: { findMany: jest.fn().mockResolvedValue([]) },
        watchTVSeason: { findMany: jest.fn().mockResolvedValue([]) },
    },
}));

describe('GET /api/current/torrents', () => {
    it('returns movies with torrent', async () => {
        const req = new NextRequest('http://x/api/current/torrents?watch_movies=1');
        const res = await GET(req);
        expect(res.status).toBe(200);
        const body = await res.json();
        expect(body).toHaveLength(1);
        expect(body[0].torrent).toBeDefined();
    });

    it('handles failure 500', async () => {
        jest.resetModules();
        // quick failure by throwing inside getSettings
        jest.doMock('@/lib/settings/getSettings', () => ({
            getSettings: jest.fn().mockRejectedValue(new Error('boom')),
        }));
        const { GET: FailingGET } = await import('../route');
        const res = await FailingGET(new NextRequest('http://x/api/current/torrents'));
        expect(res.status).toBe(500);
    });
});
