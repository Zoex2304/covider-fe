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

export interface CovidDataRow {
  observationdate: string;
  provincestate: string;
  country: string;
  last_update: string | null;
  confirmed: number;
  deaths: number;
  recovered: number;
  active: number;
  year: number;
  month: number;
  day: number;
  dayofweek: number;
  weekofyear: number;
  quarter: number;
  dayofyear: number;
  cfr: number;
  recoveryrate: number;
  activerate: number;
  population_2024: number | null;
  image_url: string | null;
  alpha2: string | null;
  alpha3: string | null;
  region: string | null;
  subregion: string | null;
  [key: string]: unknown;
}

export interface PaginationMeta {
  page: number;
  page_size: number;
  total_records: number;
  total_pages: number;
  sort_by: string;
  sort_order: string;
}

export interface AllDataResponse {
  status: string;
  data: CovidDataRow[];
  pagination: PaginationMeta;
}

