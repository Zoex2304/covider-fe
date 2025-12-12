// ============================================================================
// FILE: src/features/data-tables/services/dataSourceService.ts
// ============================================================================

import { apiClient } from "@/services/api/client";
import type { DataSourceResponse, DataSourceType } from "../types";

class DataSourceService {
  async fetchDataSource(
    fileType: DataSourceType,
    fileId: string
  ): Promise<DataSourceResponse> {
    try {
      const response = await apiClient.get<DataSourceResponse>(
        `/api/v1/data-sources/${fileType}/${fileId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch data source ${fileType}/${fileId}:`, error);
      throw new Error(`Failed to load data for ${fileId}.`);
    }
  }
}

export const dataSourceService = new DataSourceService();
