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
        movies: { videos: jest.fn().mockResolvedValue({ results: [{ key: 'trailer' }] }) },
        tv: { videos: jest.fn().mockResolvedValue({ results: [{ key: 'clip' }] }) },
    },
}));
import { tmdb } from '@/lib/services/tmdb';

describe('GET /api/search/media/:type/:id/videos', () => {
    it('400 invalid type', async () => {
        const r = await GET({} as NextRequest, { params: { media_type: 'bad', media_id: '1' } });
        expect(r.status).toBe(400);
    });
    it('400 invalid id', async () => {
        const r = await GET({} as NextRequest, {
            params: { media_type: 'movie', media_id: 'abc' },
        });
        expect(r.status).toBe(400);
    });
    it('movie success', async () => {
        const r = await GET({} as NextRequest, { params: { media_type: 'movie', media_id: '11' } });
        expect(r.status).toBe(200);
        expect(tmdb.movies.videos).toHaveBeenCalledWith(11, expect.any(Object));
    });
    it('tv success', async () => {
        const r = await GET({} as NextRequest, { params: { media_type: 'tv', media_id: '22' } });
        expect(r.status).toBe(200);
        expect(tmdb.tv.videos).toHaveBeenCalledWith(22, expect.any(Object));
    });
    it('502 failure', async () => {
        (tmdb.movies.videos as jest.Mock).mockRejectedValueOnce(new Error('x'));
        const r = await GET({} as NextRequest, { params: { media_type: 'movie', media_id: '33' } });
        expect(r.status).toBe(502);
    });
});
