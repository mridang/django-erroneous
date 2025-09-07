/**
 * @jest-environment node
 */
jest.mock('@ctrl/transmission', () => ({}));
jest.mock('@/lib/websocket', () => ({
    sendWebSocketMessage: jest.fn(),
    WEBSOCKET_ACTIONS: { REMOVED: 'REMOVED', UPDATED: 'UPDATED' },
}));
jest.mock('@/lib/prisma', () => ({
    prisma: {
        qualityProfile: {
            findUnique: jest.fn(),
            delete: jest.fn(),
            update: jest.fn(),
        },
    },
}));

import { GET, DELETE } from '../route';
import { prisma } from '@/lib/prisma';
import { NextRequest } from 'next/server';

const findUnique = prisma.qualityProfile.findUnique as jest.Mock;
const del = prisma.qualityProfile.delete as jest.Mock;

beforeEach(() => {
    jest.clearAllMocks();
});

describe('GET /quality-profile/:id', () => {
    it('400 invalid id', async () => {
        const res = await GET({} as NextRequest, { params: { id: 'abc' } });
        expect(res.status).toBe(400);
        expect(findUnique).not.toHaveBeenCalled();
    });

    it('404 not found', async () => {
        findUnique.mockResolvedValueOnce(null);
        const res = await GET({} as NextRequest, { params: { id: '999' } });
        expect(res.status).toBe(404);
    });

    it('200 found', async () => {
        const profile = { id: 1, name: 'HD-1080p', quality: 'hd-1080p' };
        findUnique.mockResolvedValueOnce(profile);
        const res = await GET({} as NextRequest, { params: { id: '1' } });
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual(profile);
    });
});

describe('DELETE /quality-profile/:id', () => {
    it('400 invalid id', async () => {
        const res = await DELETE({} as NextRequest, { params: { id: '0' } });
        expect(res.status).toBe(400);
        expect(del).not.toHaveBeenCalled();
    });

    it('404 not found (Prisma P2025)', async () => {
        del.mockRejectedValueOnce({ code: 'P2025' });
        const res = await DELETE({} as NextRequest, { params: { id: '42' } });
        expect(res.status).toBe(404);
        expect(del).toHaveBeenCalledWith({ where: { id: 42 } });
    });

    it('200 deleted returns id', async () => {
        del.mockResolvedValueOnce({ id: 5, name: 'X', quality: 'x' });
        const res = await DELETE({} as NextRequest, { params: { id: '5' } });
        expect(res.status).toBe(200);
        const body = await res.json();
        expect(body).toEqual({ id: 5 });
        expect(del).toHaveBeenCalledWith({ where: { id: 5 } });
    });

    it('500 server error (unexpected)', async () => {
        del.mockRejectedValueOnce(new Error('DB down'));
        const res = await DELETE({} as NextRequest, { params: { id: '7' } });
        expect(res.status).toBe(500);
    });
});
