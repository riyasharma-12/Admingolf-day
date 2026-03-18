import logger from '@/utils/logger';

// Cache utilities - Redis removed, using in-memory cache or no-op
// If caching is needed in the future, implement in-memory cache or alternative solution

const DEFAULT_TTL = parseInt(process.env.CACHE_TTL || '3600', 10);

// In-memory cache (simple implementation)
const memoryCache = new Map<string, { value: any; expiresAt: number }>();

export const getCache = async <T>(key: string): Promise<T | null> => {
  try {
    const cached = memoryCache.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.value as T;
    }
    // Remove expired entry
    if (cached) {
      memoryCache.delete(key);
    }
    return null;
  } catch (error) {
    logger.error(`Cache get error for key ${key}:`, error);
    return null;
  }
};

export const setCache = async <T>(
  key: string,
  value: T,
  ttl: number = DEFAULT_TTL
): Promise<void> => {
  try {
    const expiresAt = Date.now() + ttl * 1000;
    memoryCache.set(key, { value, expiresAt });
  } catch (error) {
    logger.error(`Cache set error for key ${key}:`, error);
  }
};

export const deleteCache = async (key: string): Promise<void> => {
  try {
    memoryCache.delete(key);
  } catch (error) {
    logger.error(`Cache delete error for key ${key}:`, error);
  }
};

export const clearCachePattern = async (pattern: string): Promise<void> => {
  try {
    const regex = new RegExp(pattern.replace('*', '.*'));
    for (const key of memoryCache.keys()) {
      if (regex.test(key)) {
        memoryCache.delete(key);
      }
    }
  } catch (error) {
    logger.error(`Cache clear pattern error for ${pattern}:`, error);
  }
};

export default {
  getCache,
  setCache,
  deleteCache,
  clearCachePattern,
};
