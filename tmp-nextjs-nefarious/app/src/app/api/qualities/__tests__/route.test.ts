/**
 * @jest-environment node
 */
import { GET } from '../route';
import { PROFILE_NAMES } from '@/lib/quality';

describe('GET /api/qualities', () => {
    it('should return the list of quality profile names', async () => {
        const response = await GET();
        const body = await response.json();
        expect(response.status).toBe(200);
        expect(body).toEqual(PROFILE_NAMES);
    });
});
