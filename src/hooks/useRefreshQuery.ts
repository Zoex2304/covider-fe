// ============================================================================
// FILE: src/hooks/useRefreshQuery.ts
// Custom hook for manual query refresh functionality
// ============================================================================
import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';

/**
 * Custom hook to manually refresh/invalidate queries
 * 
 * @param queryKey - The query key to invalidate (e.g., ['countries'], ['analytics', country])
 * @returns Object with refresh function
 * 
 * @example
 * const { refresh, isRefreshing } = useRefreshQuery(['countries']);
 * 
 * <Button onClick={refresh}>Refresh Data</Button>
 */
export function useRefreshQuery(queryKey: string | string[]) {
    const queryClient = useQueryClient();

    const refresh = useCallback(() => {
        const key = Array.isArray(queryKey) ? queryKey : [queryKey];
        queryClient.invalidateQueries({ queryKey: key });
    }, [queryClient, queryKey]);

    return { refresh };
}

/**
 * Hook to refresh all queries (global refresh)
 * 
 * @example
 * const { refreshAll } = useRefreshAllQueries();
 * 
 * <Button onClick={refreshAll}>Refresh All Data</Button>
 */
export function useRefreshAllQueries() {
    const queryClient = useQueryClient();

    const refreshAll = useCallback(() => {
        queryClient.invalidateQueries();
    }, [queryClient]);

    return { refreshAll };
}
