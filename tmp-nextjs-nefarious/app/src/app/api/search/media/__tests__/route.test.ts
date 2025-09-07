/**
 * @jest-environment node
 */
import { GET } from '../route';
import { NextRequest } from 'next/server';

jest.mock('@/lib/settings/getSettings', () => ({
    getSettings: jest.fn().mockResolvedValue({ language: 'en' }),
}));
jest.mock('@/lib/services/tmdb', () => ({
    tmdb: {
        search: {
            movie: jest.fn().mockResolvedValue({ results: [{ id: 1 }] }),
            tv: jest.fn().mockResolvedValue({ results: [{ id: 2 }] }),
        },
    },
}));

import { tmdb } from '@/lib/services/tmdb';

function req(url: string) {
    return new NextRequest(url);
}

describe('GET /api/search/media', () => {
    it('400 missing q', async () => {
        const res = await GET(req('http://x/api/search/media?media_type=tv'));
        expect(res.status).toBe(400);
    });
    it('400 invalid media_type', async () => {
        const res = await GET(req('http://x/api/search/media?media_type=bad&q=test'));
        expect(res.status).toBe(400);
    });
    it('tv branch success', async () => {
        const res = await GET(req('http://x/api/search/media?media_type=tv&q=show&page=3'));
        expect(res.status).toBe(200);
        expect(tmdb.search.tv).toHaveBeenCalledWith('show', 3, expect.any(Object));
    });
    it('movie branch success default page', async () => {
        const res = await GET(req('http://x/api/search/media?media_type=movie&q=film'));
        expect(res.status).toBe(200);
        expect(tmdb.search.movie).toHaveBeenCalledWith('film', 1, expect.any(Object));
    });
    it('502 TMDB failure', async () => {
        (tmdb.search.movie as jest.Mock).mockRejectedValueOnce(new Error('boom'));
        const res = await GET(req('http://x/api/search/media?media_type=movie&q=fail'));
        expect(res.status).toBe(502);
    });
});
