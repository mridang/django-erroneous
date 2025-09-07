/**
 * @jest-environment node
 */
import { GET } from '../route';

describe('GET /api/media-categories', () => {
    it('returns categories', async () => {
        const res = await GET();
        expect(res.status).toBe(200);
        const body = await res.json();
        expect(body).toEqual({ mediaCategories: ['movie', 'tv'] });
    });
});
