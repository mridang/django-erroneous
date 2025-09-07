/**
 * @jest-environment node
 */

// External deps (optional)
jest.mock('@ctrl/transmission', () => ({}));
jest.mock('@/lib/websocket', () => ({
    sendWebSocketMessage: jest.fn(),
    WEBSOCKET_ACTIONS: { UPDATED: 'UPDATED' },
}));
jest.mock('@/lib/tasks/watchMediaTasks', () => ({}));

// Prisma inline mock – only findMany needed here
jest.mock('@/lib/prisma', () => ({
    prisma: {
        qualityProfile: {
            findMany: jest.fn(),
        },
    },
}));

import { GET } from '../route';
import { prisma } from '@/lib/prisma';

const profileFindMany = prisma.qualityProfile.findMany as jest.Mock;

beforeEach(() => {
    jest.clearAllMocks();
});

describe('GET /api/quality-profiles', () => {
    it('returns list of profiles (200)', async () => {
        const mockProfiles = [
            {
                id: 1,
                name: 'HD-1080p',
                quality: 'hd-1080p',
                min_size_gb: null,
                max_size_gb: null,
                require_hdr: null,
                require_five_point_one: null,
            },
            {
                id: 2,
                name: 'SD',
                quality: 'sd',
                min_size_gb: null,
                max_size_gb: null,
                require_hdr: null,
                require_five_point_one: null,
            },
        ];

        profileFindMany.mockResolvedValue(mockProfiles);

        const res = await GET();
        expect(res.status).toBe(200);

        const body = await res.json();
        expect(body).toEqual(mockProfiles);
        expect(profileFindMany).toHaveBeenCalledTimes(1);
    });

    it('returns empty list (200) when none exist', async () => {
        profileFindMany.mockResolvedValueOnce([]);

        const res = await GET();
        expect(res.status).toBe(200);

        const body = await res.json();
        expect(body).toEqual([]);
    });
});
