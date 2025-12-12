// ============================================================================
// FILE: src/features/data-tables/types/index.ts
// ============================================================================

export type DataRow = Record<string, string | number | null | boolean>;

export interface DataSourceResponse {
  status: string;
  file_id: string;
  type: "raw" | "processed";
  description: string;
  total_rows: number;           // Diubah dari total_row_count_in_file
  returned_rows: number;        // Diubah dari returned_row_count
  slicing_applied: string;
  data: DataRow[];
}

export type DataSourceType = "raw" | "processed";
