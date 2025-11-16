// ============================================================================
// FILE: src/features/reports/utils/index.ts
// Utility functions for report operations
// ============================================================================

import type { 
  DynamicReport, 
  ReportParams, 
  ValidationResult,
  ReportEndpointData 
} from '../types';

/**
 * Build URL with query parameters
 */
/**
 * Build URL with query parameters and path parameters
 */
export function buildUrl(
  baseUrl: string, 
  params?: ReportParams,
  pathParams?: Record<string, string>
): string {
  let url = baseUrl;
  
  // Handle path parameters first
  if (pathParams && Object.keys(pathParams).length > 0) {
    Object.entries(pathParams).forEach(([key, value]) => {
      url = url.replace(`{${key}}`, encodeURIComponent(value));
    });
  }
  
  // Then handle query parameters
  if (!params || Object.keys(params).length === 0) {
    return url;
  }

  const urlObj = new URL(url, 'http://dummy.com');
  const searchParams = new URLSearchParams(urlObj.search);
  
  Object.entries(params).forEach(([key, value]) => {
    if (value && value.trim() !== '') {
      searchParams.set(key, value);
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `${url.split('?')[0]}?${queryString}` : url.split('?')[0];
}

/**
 * Generate filename suffix from parameters
 */
export function generateParamSuffix(params: ReportParams): string {
  return Object.entries(params)
    .map(([key, value]) => `${key}_${value}`)
    .join('_')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .toLowerCase();
}

/**
 * Generate filename with timestamp
 */
export function generateTimestampedFilename(
  baseName: string,
  extension: string = 'png'
): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  return `${baseName}_${timestamp}.${extension}`;
}

/**
 * Validate report parameters
 */
export function validateParams(
  report: DynamicReport,
  params: ReportParams
): ValidationResult {
  const errors: string[] = [];

  report.paramConfigs.forEach((config) => {
    const value = params[config.key];

    // Check required fields
    if (config.required && (!value || value.trim() === '')) {
      errors.push(`${config.label} is required`);
      return;
    }

    // Skip validation if value is empty and not required
    if (!value) return;

    // Validate number type
    if (config.type === 'number') {
      const numValue = Number(value);
      if (isNaN(numValue)) {
        errors.push(`${config.label} must be a number`);
      } else {
        if (config.min !== undefined && numValue < config.min) {
          errors.push(`${config.label} must be at least ${config.min}`);
        }
        if (config.max !== undefined && numValue > config.max) {
          errors.push(`${config.label} must be at most ${config.max}`);
        }
      }
    }

    // Validate date type
    if (config.type === 'date') {
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        errors.push(`${config.label} must be a valid date`);
      }
    }

    // Validate select type
    if (config.type === 'select' && config.options) {
      const validValues = config.options.map((opt) => opt.value);
      if (!validValues.includes(value)) {
        errors.push(`${config.label} must be one of: ${validValues.join(', ')}`);
      }
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Get default parameters for a dynamic report
 */
export function getDefaultParams(report: DynamicReport): ReportParams {
  const params: Record<string, string> = {};

  report.paramConfigs.forEach((config) => {
    if (config.defaultValue) {
      params[config.key] = config.defaultValue;
    }
  });

  return params;
}

/**
 * Create endpoint data from report and parameters
 */
export function createEndpointData(
  baseUrl: string,
  filename: string,
  params: ReportParams = {}
): ReportEndpointData {
  return {
    url: buildUrl(baseUrl, params),
    filename,
    params,
  };
}

/**
 * Clean up blob URL to prevent memory leaks
 */
export function cleanupBlobUrl(blobUrl: string): void {
  if (blobUrl.startsWith('blob:')) {
    URL.revokeObjectURL(blobUrl);
  }
}

/**
 * Extract error message from various error types
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === 'string') {
    return error;
  }

  return 'An unknown error occurred';
}

/**
 * Create blob and trigger download
 */
export function downloadBlob(blob: Blob, filename: string): string {
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return blobUrl;
}

/**
 * Delay execution for specified milliseconds
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}