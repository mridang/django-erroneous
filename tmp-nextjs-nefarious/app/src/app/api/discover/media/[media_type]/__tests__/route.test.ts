/**
 * @jest-environment node
 */
import { GET } from '../route';
import { NextRequest } from 'next/server';

// Mock fetch used inside tmdb service
global.fetch = jest.fn();

// Mock getSettings (current route depends on it)
jest.mock('@/lib/settings/getSettings', () => ({
    getSettings: jest.fn().mockResolvedValue({
        tmdb_token: 'test-token',
        language: undefined, // or your default
    }),
}));

describe('GET /api/discover/media/[media_type]', () => {
    beforeEach(() => {
        (fetch as jest.Mock).mockReset();
    });

    it('returns discovered movies and forwards query params (200)', async () => {
        const mockResults = { results: [{ id: 1, title: 'Discovered Movie' }] };
        (fetch as jest.Mock).mockResolvedValueOnce({
            ok: true,
            json: async () => mockResults,
        });

        const req = new NextRequest(
            'http://localhost/api/discover/media/movie?sort_by=popularity.desc&page=3'
        );
        const res = await GET(req, { params: { media_type: 'movie' } });
        expect(res.status).toBe(200);
        const body = await res.json();
        expect(body).toEqual(mockResults.results);

        const calledUrl = (fetch as jest.Mock).mock.calls[0][0] as string;
        expect(calledUrl).toContain('/discover/movie');
        expect(calledUrl).toContain('sort_by=popularity.desc');
        expect(calledUrl).toContain('page=3');
        expect(calledUrl).toContain('api_key=test-token');
    });

    it('returns discovered tv (200)', async () => {
        const mockResults = { results: [{ id: 9, name: 'Some Show' }] };
        (fetch as jest.Mock).mockResolvedValueOnce({
            ok: true,
            json: async () => mockResults,
        });

        const req = new NextRequest('http://localhost/api/discover/media/tv?with_genres=18');
        const res = await GET(req, { params: { media_type: 'tv' } });
        expect(res.status).toBe(200);
        const body = await res.json();
        expect(body).toEqual(mockResults.results);

        const calledUrl = (fetch as jest.Mock).mock.calls[0][0] as string;
        expect(calledUrl).toContain('/discover/tv');
        expect(calledUrl).toContain('with_genres=18');
    });

    it('400 invalid media_type', async () => {
        const req = new NextRequest('http://localhost/api/discover/media/invalid');
        const res = await GET(req, { params: { media_type: 'invalid' } });
        expect(res.status).toBe(400);
        expect(fetch).not.toHaveBeenCalled();
    });

    it('502 when TMDB returns not ok', async () => {
        (fetch as jest.Mock).mockResolvedValueOnce({
            ok: false,
            status: 401,
            statusText: 'Unauthorized',
            json: async () => ({}),
        });
        const req = new NextRequest(
            'http://localhost/api/discover/media/movie?sort_by=popularity.desc'
        );
        const res = await GET(req, { params: { media_type: 'movie' } });
        expect(res.status).toBe(502);
    });

    it('502 when fetch throws', async () => {
        (fetch as jest.Mock).mockRejectedValueOnce(new Error('network fail'));
        const req = new NextRequest('http://localhost/api/discover/media/tv');
        const res = await GET(req, { params: { media_type: 'tv' } });
        expect(res.status).toBe(502);
    });
});
