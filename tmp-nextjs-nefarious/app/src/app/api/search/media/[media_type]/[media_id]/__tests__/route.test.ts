/**
 * @jest-environment node
 */
import { GET } from '../route';
import { NextRequest } from 'next/server';

global.fetch = jest.fn();

// Mock getSettings (the route uses this)
jest.mock('@/lib/settings/getSettings', () => ({
    getSettings: jest.fn().mockResolvedValue({
        tmdb_token: 'test-token',
        language: undefined,
    }),
}));

describe('GET /api/search/media/[media_type]/[media_id]', () => {
    beforeEach(() => {
        (fetch as jest.Mock).mockReset();
    });

    it('200 movie details successfully', async () => {
        const mockDetails = { id: 123, title: 'Test Movie' };
        (fetch as jest.Mock).mockResolvedValueOnce({
            ok: true,
            json: async () => mockDetails,
        });

        const res = await GET({} as NextRequest, {
            params: { media_type: 'movie', media_id: '123' },
        });

        expect(res.status).toBe(200);
        const body = await res.json();
        expect(body).toEqual(mockDetails);

        const url = (fetch as jest.Mock).mock.calls[0][0] as string;
        expect(url).toContain('/movie/123');
        expect(url).toContain('api_key=test-token');
    });

    it('400 invalid media_type', async () => {
        const res = await GET({} as NextRequest, {
            params: { media_type: 'wrong', media_id: '123' },
        });
        expect(res.status).toBe(400);
        expect(fetch).not.toHaveBeenCalled();
    });

    // (Optional) add more coverage:

    it('400 invalid media_id', async () => {
        const res = await GET({} as NextRequest, {
            params: { media_type: 'movie', media_id: 'abc' },
        });
        expect(res.status).toBe(400);
        expect(fetch).not.toHaveBeenCalled();
    });

    it('502 TMDB non-ok response', async () => {
        (fetch as jest.Mock).mockResolvedValueOnce({
            ok: false,
            status: 404,
            statusText: 'Not Found',
            json: async () => ({}),
        });
        const res = await GET({} as NextRequest, {
            params: { media_type: 'movie', media_id: '321' },
        });
        expect(res.status).toBe(502);
    });

    it('200 tv details with seasons (season 0 filtered)', async () => {
        const showDetail = {
            id: 999,
            name: 'Show',
            seasons: [{ season_number: 0 }, { season_number: 1 }, { season_number: 2 }],
        };
        const season1 = { episodes: [{ id: 11 }] };
        const season2 = { episodes: [{ id: 21 }, { id: 22 }] };

        (fetch as jest.Mock)
            .mockResolvedValueOnce({ ok: true, json: async () => showDetail }) // show detail
            .mockResolvedValueOnce({ ok: true, json: async () => season1 }) // season 1
            .mockResolvedValueOnce({ ok: true, json: async () => season2 }); // season 2

        const res = await GET({} as NextRequest, {
            params: { media_type: 'tv', media_id: '999' },
        });

        expect(res.status).toBe(200);
        const body = await res.json();
        expect(body.seasons).toHaveLength(2);
        expect(body.seasons.map((s: any) => s.season_number)).toEqual([1, 2]);
        expect(body.seasons[0].episodes).toHaveLength(1);
        expect(body.seasons[1].episodes).toHaveLength(2);
        expect((fetch as jest.Mock).mock.calls[0][0]).toContain('/tv/999?');
        expect((fetch as jest.Mock).mock.calls[1][0]).toContain('/tv/999/season/1?');
        expect((fetch as jest.Mock).mock.calls[2][0]).toContain('/tv/999/season/2?');
    });
});
