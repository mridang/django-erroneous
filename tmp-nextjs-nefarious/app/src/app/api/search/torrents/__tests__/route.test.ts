/**
 * @jest-environment node
 */
import { GET } from '../route';
import { NextRequest } from 'next/server';

jest.mock('@/lib/settings/getSettings', () => ({
    getSettings: jest.fn().mockResolvedValue({
        jackett_host: 'jackett',
        jackett_port: 9117,
        jackett_token: 'abc',
    }),
}));
jest.mock('@/lib/services/jackett', () => ({
    searchTorrents: jest.fn(),
    SEARCH_MEDIA_TYPE_MOVIE: 'movie',
    SEARCH_MEDIA_TYPE_TV: 'tv',
}));

import { searchTorrents } from '@/lib/services/jackett';

describe('GET /api/search/torrents', () => {
    beforeEach(() => {
        (searchTorrents as jest.Mock).mockReset();
    });

    function makeReq(url: string) {
        return new NextRequest(url);
    }

    it('400 when missing q', async () => {
        const res = await GET(makeReq('http://x/api/search/torrents'));
        expect(res.status).toBe(400);
    });

    it('returns results (movie default)', async () => {
        (searchTorrents as jest.Mock).mockResolvedValue([{ Title: 'X' }]);
        const res = await GET(makeReq('http://x/api/search/torrents?q=test+movie'));
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual([{ Title: 'X' }]);
        expect(searchTorrents).toHaveBeenCalledWith('test movie', 'movie', expect.any(Object));
    });

    it('uses tv media_type', async () => {
        (searchTorrents as jest.Mock).mockResolvedValue([]);
        await GET(makeReq('http://x/api/search/torrents?q=abc&media_type=tv'));
        expect(searchTorrents).toHaveBeenCalledWith('abc', 'tv', expect.any(Object));
    });

    it('502 on jackett failure', async () => {
        (searchTorrents as jest.Mock).mockRejectedValue(new Error('fail'));
        const res = await GET(makeReq('http://x/api/search/torrents?q=abc'));
        expect(res.status).toBe(502);
    });
});
