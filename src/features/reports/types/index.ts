// ============================================================================
// FILE: src/features/reports/types/index.ts
// Centralized type definitions for reports feature
// ============================================================================

// Base report interface
export interface BaseReport {
  id: string;
  title: string;
  description: string;
}

// Static report without parameters
export interface StaticReport extends BaseReport {
  endpoint: string;
  type: 'static';
}

// Parameter configuration for dynamic reports
export interface ParamConfig {
  key: string;
  label: string;
  type: 'select' | 'input' | 'date' | 'number';
  options?: ReadonlyArray<{ value: string; label: string }>;
  defaultValue?: string;
  required?: boolean;
  min?: number;
  max?: number;
}

// Dynamic report with configurable parameters
export interface DynamicReport extends BaseReport {
  baseEndpoint: string;
  paramConfigs: ReadonlyArray<ParamConfig>;
  type: 'dynamic';
}

// Union type for all report types
export type Report = StaticReport | DynamicReport;

// Type guard functions
export function isStaticReport(report: Report): report is StaticReport {
  return report.type === 'static';
}

export function isDynamicReport(report: Report): report is DynamicReport {
  return report.type === 'dynamic';
}

// Endpoint data for API requests
export interface ReportEndpointData {
  url: string;
  filename: string;
  params: Readonly<Record<string, string>>;
}

// Operation results
export interface OperationResult {
  success: boolean;
  error?: string;
}

export interface DownloadResult extends OperationResult {
  filename: string;
  blobUrl?: string;
}

export interface ViewResult extends OperationResult {
  imageUrl?: string;
}

export interface ReportMetadata {
  size: number;
  type: string;
  lastModified?: string;
}

// Validation result
export interface ValidationResult {
  isValid: boolean;
  errors: ReadonlyArray<string>;
}

// Report parameters
export type ReportParams = Readonly<Record<string, string>>;