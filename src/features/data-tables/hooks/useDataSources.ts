// ============================================================================
// FILE: src/features/data-tables/hooks/useDataSources.ts
// ============================================================================

import { useQuery } from '@tanstack/react-query';
import { dataSourceService } from '../services/dataSourceService';
import type { DataSourceType } from '../types';

const QUERY_KEYS = {
  dataSource: (fileType: DataSourceType, fileId: string) =>
    ['dataSource', fileType, fileId] as const,
};

export function useDataSource(fileType: DataSourceType, fileId: string) {
  return useQuery({
    queryKey: QUERY_KEYS.dataSource(fileType, fileId),
    queryFn: () => dataSourceService.fetchDataSource(fileType, fileId),
    // Uses global cache settings: 1-hour staleTime, 1-hour gcTime
  });
}
