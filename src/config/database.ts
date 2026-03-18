import { PrismaClient } from '@prisma/client';

// Build DATABASE_URL from individual components if not provided
const buildDatabaseUrl = (): string => {
  if (process.env.DATABASE_URL) {
    // Add connection timeout if not already present
    const url = process.env.DATABASE_URL;
    if (!url.includes('connect_timeout')) {
      return url + (url.includes('?') ? '&' : '?') + 'connect_timeout=10';
    }
    return url;
  }

  // Build from individual components
  const username = encodeURIComponent(process.env.DB_USERNAME || 'gench');
  const password = encodeURIComponent(process.env.DB_PASSWORD || 'gench123');
  const host = process.env.DB_HOST || 'localhost';
  const port = process.env.DB_PORT || '5432';
  const database = process.env.DB_NAME || 'gench';

  return `postgresql://${username}:${password}@${host}:${port}/${database}?schema=public&connect_timeout=10`;
};

// Set DATABASE_URL for Prisma if not already set
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = buildDatabaseUrl();
}

const prisma = new PrismaClient({
  log:
    process.env.NODE_ENV === 'development'
      ? [ 'error', 'warn']
      : ['error'],
});

export default prisma;
