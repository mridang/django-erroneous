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
        movies: { similar: jest.fn().mockResolvedValue({ results: [] }) },
        tv: { similar: jest.fn().mockResolvedValue({ results: [] }) },
    },
}));

import { tmdb } from '@/lib/services/tmdb';

const make = (u: string) => new NextRequest(u);

describe('GET /api/search/media/similar', () => {
    it('400 missing id', async () => {
        const res = await GET(make('http://x/api/search/media/similar?media_type=movie'));
        expect(res.status).toBe(400);
    });
    it('400 invalid id', async () => {
        const res = await GET(
            make('http://x/api/search/media/similar?media_type=movie&tmdb_media_id=abc')
        );
        expect(res.status).toBe(400);
    });
    it('movie success', async () => {
        const res = await GET(
            make('http://x/api/search/media/similar?media_type=movie&tmdb_media_id=12')
        );
        expect(res.status).toBe(200);
        expect(tmdb.movies.similar).toHaveBeenCalledWith(12, expect.any(Object));
    });
    it('tv success', async () => {
        const res = await GET(
            make('http://x/api/search/media/similar?media_type=tv&tmdb_media_id=99')
        );
        expect(res.status).toBe(200);
        expect(tmdb.tv.similar).toHaveBeenCalledWith(99, expect.any(Object));
    });
    it('502 failure', async () => {
        (tmdb.movies.similar as jest.Mock).mockRejectedValueOnce(new Error('fail'));
        const res = await GET(
            make('http://x/api/search/media/similar?media_type=movie&tmdb_media_id=33')
        );
        expect(res.status).toBe(502);
    });
});
