import { PrismaClient } from '@prisma/client';
import env from './env.js';

const globalForPrisma = globalThis;

const prisma =
  globalForPrisma.__inkblogPrisma ||
  new PrismaClient({
    log: env.nodeEnv === 'development' ? ['warn', 'error'] : ['error'],
  });

if (env.nodeEnv !== 'production') {
  globalForPrisma.__inkblogPrisma = prisma;
}

export default prisma;
