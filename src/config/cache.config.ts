// ============================================================================
// FILE: src/config/cache.config.ts
// Cache configuration for React Query
// ============================================================================

/**
 * Cache duration constants for React Query
 * 
 * ONE_HOUR: 3,600,000ms (1 hour)
 * - Used for staleTime: how long data is considered fresh
 * - Used for cacheTime: how long unused data stays in memory
 */
export const CACHE_CONFIG = {
    /** 1 hour in milliseconds */
    ONE_HOUR: 60 * 60 * 1000, // 3,600,000ms

    /** Stale time for static data (data that only changes with parameter changes) */
    STATIC_DATA_STALE_TIME: 60 * 60 * 1000, // 1 hour

    /** Garbage collection time for static data (how long to keep in memory) */
    STATIC_DATA_GC_TIME: 60 * 60 * 1000, // 1 hour
} as const;
