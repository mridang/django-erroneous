import { PrismaClient } from '@prisma/client';
import { DeepMockProxy, mockDeep } from 'jest-mock-extended';

console.log('--- LOG: Entering src/__mocks__/lib-prisma.ts ---'); // ADD THIS LINE
const prismaMock: DeepMockProxy<PrismaClient> = mockDeep<PrismaClient>();
console.log('--- LOG: prismaMock created:', !!prismaMock); // ADD THIS LINE (should be true)

export const mockPrisma = prismaMock;
console.log('--- LOG: mockPrisma exported:', !!mockPrisma); // ADD THIS LINE (should be true)

const mockModule = { prisma: prismaMock };
export default mockModule;
console.log('--- LOG: Exiting src/__mocks__/lib-prisma.ts ---'); // ADD THIS LINE
