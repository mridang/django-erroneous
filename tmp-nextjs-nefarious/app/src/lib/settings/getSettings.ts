import { prisma } from '@/lib/prisma';
import { NefariousSettings } from '@prisma/client';

export async function getSettings(): Promise<NefariousSettings> {
    // Assume only one row exists (like Django). You may enforce via migration.
    const record = await prisma.nefariousSettings.findFirst();
    if (!record) {
        throw new Error('NefariousSettings row not found');
    }
    return record;
}
