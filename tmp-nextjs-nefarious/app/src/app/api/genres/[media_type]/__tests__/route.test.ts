/**
 * @jest-environment node
 */
import { GET } from '../route';
import { NextRequest } from 'next/server';

// Mock fetch used inside tmdb service
global.fetch = jest.fn();

// Mock getSettings to return the structure your tmdb service expects
jest.mock('@/lib/settings/getSettings', () => ({
    getSettings: jest.fn().mockResolvedValue({
        tmdb_token: 'test-token',
        language: undefined,
    }),
}));

// Nothing else needed from config now, but if other tests import config it's fine.
// jest.mock('@/lib/config', () => ({ config: { TMDB_TOKEN: 'legacy-unused' }}));

describe('GET /api/genres/[media_type]', () => {
    beforeEach(() => {
        (fetch as jest.Mock).mockReset();
    });

    it('returns movie genres (200)', async () => {
        const mockGenres = { genres: [{ id: 28, name: 'Action' }] };
        (fetch as jest.Mock).mockResolvedValueOnce({
            ok: true,
            json: async () => mockGenres,
        });

        const res = await GET({} as NextRequest, { params: { media_type: 'movie' } });
        expect(res.status).toBe(200);
        const body = await res.json();
        expect(body).toEqual(mockGenres.genres);

        // Verify the constructed URL minimally (don’t hard‑code ordering of query params)
        const calledUrl = (fetch as jest.Mock).mock.calls[0][0] as string;
        expect(calledUrl).toContain('/genre/movie/list');
        expect(calledUrl).toContain('api_key=test-token');
    });

    it('400 invalid media_type', async () => {
        const res = await GET({} as NextRequest, { params: { media_type: 'invalid' } });
        expect(res.status).toBe(400);
        expect(fetch).not.toHaveBeenCalled();
    });

    it('502 when TMDB request not ok', async () => {
        (fetch as jest.Mock).mockResolvedValueOnce({
            ok: false,
            status: 401,
            statusText: 'Unauthorized',
            json: async () => ({}),
        });
        const res = await GET({} as NextRequest, { params: { media_type: 'tv' } });
        expect(res.status).toBe(502);
    });

    it('502 when fetch throws', async () => {
        (fetch as jest.Mock).mockRejectedValueOnce(new Error('network down'));
        const res = await GET({} as NextRequest, { params: { media_type: 'movie' } });
        expect(res.status).toBe(502);
    });
});
