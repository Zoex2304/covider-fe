// ============================================================================
// FILE: src/features/reports/services/reportService.ts
// Business logic layer for report operations
// ============================================================================

import type {
  Report,
  StaticReport,
  DynamicReport,
  ReportParams,
  ReportEndpointData,
  DownloadResult,
  ViewResult,
  ValidationResult,
} from '../types';
import { isStaticReport } from '../types';
import { reportRepository } from '../repositories/reportRepository';
import { reportApiService } from './reportApiService';
import {
  buildUrl,
  generateParamSuffix,
  generateTimestampedFilename,
  validateParams,
  getDefaultParams,
  createEndpointData,
  cleanupBlobUrl,
  downloadBlob,
  delay,
  getErrorMessage,
} from '../utils';
import { BLOB_CLEANUP_DELAY, DOWNLOAD_DELAY } from '../constants/reportConfigs';

export class ReportService {
  // ===== Path Parameter Configuration =====

  /**
   * Map of report IDs that use path parameters and their configuration
   */
  private readonly pathParameterConfig: Record<string, {
    pathParams: string[]; // Parameter keys that should be path parameters
    template: string; // URL template with {param} placeholders
  }> = {
      'epidemic-waves': {
        pathParams: ['country'],
        template: '/api/v1/advanced-analytics/epidemic-waves/{country}'
      },
      // Add other reports with path parameters here as needed
    };

  /**
   * Check if a report uses path parameters
   */
  private usesPathParameters(reportId: string): boolean {
    return reportId in this.pathParameterConfig;
  }

  /**
   * Extract path parameters from the parameters object
   */
  private extractPathAndQueryParams(
    report: DynamicReport,
    params: ReportParams
  ): { pathParams: ReportParams; queryParams: ReportParams } {
    const pathParams: ReportParams = {};
    const queryParams: ReportParams = {};

    if (!this.usesPathParameters(report.id)) {
      // If report doesn't use path parameters, all params go to query
      return { pathParams: {}, queryParams: params };
    }

    const config = this.pathParameterConfig[report.id];

    Object.entries(params).forEach(([key, value]) => {
      if (config.pathParams.includes(key)) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (pathParams as any)[key] = value;
      } else {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (queryParams as any)[key] = value;
      }
    });

    return { pathParams, queryParams };
  }

  /**
   * Build URL with path parameters
   */
  private buildUrlWithPathParams(
    baseTemplate: string,
    pathParams: ReportParams,
    queryParams: ReportParams
  ): string {
    let url = baseTemplate;

    // Replace path parameters in the template
    Object.entries(pathParams).forEach(([key, value]) => {
      url = url.replace(`{${key}}`, encodeURIComponent(value));
    });

    // Add query parameters
    if (Object.keys(queryParams).length > 0) {
      const searchParams = new URLSearchParams();
      Object.entries(queryParams).forEach(([key, value]) => {
        if (value && value.trim() !== '') {
          searchParams.append(key, value);
        }
      });
      url += `?${searchParams.toString()}`;
    }

    return url;
  }

  // ===== Report Queries =====

  getStaticReports(): ReadonlyArray<StaticReport> {
    return reportRepository.getStaticReports();
  }

  getDynamicReports(): ReadonlyArray<DynamicReport> {
    return reportRepository.getDynamicReports();
  }

  getAllReports(): ReadonlyArray<Report> {
    return reportRepository.getAllReports();
  }

  findReportById(id: string): Report | undefined {
    return reportRepository.findById(id);
  }

  // ===== Endpoint Preparation =====

  prepareStaticEndpoint(
    report: StaticReport,
    params?: ReportParams
  ): ReportEndpointData {
    const url = buildUrl(report.endpoint, params);
    return createEndpointData(url, `${report.id}.png`, params);
  }

  prepareDynamicEndpoint(
    report: DynamicReport,
    params: ReportParams
  ): ReportEndpointData {
    const validation = this.validateDynamicParams(report, params);
    if (!validation.isValid) {
      throw new Error(`Invalid parameters: ${validation.errors.join(', ')}`);
    }

    let url: string;
    let finalParams = params;

    if (this.usesPathParameters(report.id)) {
      // Handle reports with path parameters
      const config = this.pathParameterConfig[report.id];
      const { pathParams, queryParams } = this.extractPathAndQueryParams(report, params);

      url = this.buildUrlWithPathParams(config.template, pathParams, queryParams);
      finalParams = { ...pathParams, ...queryParams };
    } else {
      // Handle normal reports with query parameters only
      url = buildUrl(report.baseEndpoint, params);
    }

    const suffix = generateParamSuffix(finalParams);
    const filename = `${report.id}_${suffix}.png`;

    // Debug logging
    console.log('[ReportService] Preparing dynamic endpoint:', {
      reportId: report.id,
      usesPathParams: this.usesPathParameters(report.id),
      params,
      generatedUrl: url,
      filename,
    });

    return createEndpointData(url, filename, finalParams);
  }

  prepareEndpoint(report: Report, params?: ReportParams): ReportEndpointData {
    if (isStaticReport(report)) {
      return this.prepareStaticEndpoint(report, params);
    }

    if (!params) {
      throw new Error('Dynamic reports require parameters');
    }

    return this.prepareDynamicEndpoint(report, params);
  }

  // ===== Parameter Operations =====

  getDefaultParams(report: DynamicReport): ReportParams {
    return getDefaultParams(report);
  }

  validateDynamicParams(
    report: DynamicReport,
    params: ReportParams
  ): ValidationResult {
    return validateParams(report, params);
  }

  // ===== Report Operations =====

  async viewReport(endpointData: ReportEndpointData): Promise<ViewResult> {
    try {
      const blob = await reportApiService.fetchReportBlob(endpointData);
      const imageUrl = URL.createObjectURL(blob);

      return {
        success: true,
        imageUrl,
      };
    } catch (error) {
      return {
        success: false,
        error: getErrorMessage(error),
      };
    }
  }

  async downloadReport(
    endpointData: ReportEndpointData
  ): Promise<DownloadResult> {
    try {
      const blob = await reportApiService.fetchReportBlob(endpointData);
      const blobUrl = downloadBlob(blob, endpointData.filename);

      // Clean up blob URL after delay
      setTimeout(() => cleanupBlobUrl(blobUrl), BLOB_CLEANUP_DELAY);

      return {
        success: true,
        filename: endpointData.filename,
        blobUrl,
      };
    } catch (error) {
      return {
        success: false,
        filename: endpointData.filename,
        error: getErrorMessage(error),
      };
    }
  }

  async downloadReportWithTimestamp(
    report: Report,
    params?: ReportParams
  ): Promise<DownloadResult> {
    const endpointData = this.prepareEndpoint(report, params);
    const timestampedFilename = generateTimestampedFilename(
      report.id.replace(/_/g, '-')
    );

    const modifiedEndpointData: ReportEndpointData = {
      ...endpointData,
      filename: timestampedFilename,
    };

    return this.downloadReport(modifiedEndpointData);
  }

  async downloadMultipleReports(
    reports: Array<{ report: Report; params?: ReportParams }>
  ): Promise<DownloadResult[]> {
    const results: DownloadResult[] = [];

    for (const { report, params } of reports) {
      try {
        const endpointData = this.prepareEndpoint(report, params);
        const result = await this.downloadReport(endpointData);
        results.push(result);

        // Delay between downloads
        await delay(DOWNLOAD_DELAY);
      } catch (error) {
        results.push({
          success: false,
          filename: `${report.id}.png`,
          error: getErrorMessage(error),
        });
      }
    }

    return results;
  }

  // ===== Quick Operations =====

  async quickViewStaticReport(
    reportId: string,
    params?: ReportParams
  ): Promise<ViewResult> {
    const report = reportRepository.findStaticById(reportId);
    if (!report) {
      return {
        success: false,
        error: `Static report not found: ${reportId}`,
      };
    }

    const endpointData = this.prepareStaticEndpoint(report, params);
    return this.viewReport(endpointData);
  }

  async quickDownloadStaticReport(
    reportId: string,
    params?: ReportParams
  ): Promise<DownloadResult> {
    const report = reportRepository.findStaticById(reportId);
    if (!report) {
      return {
        success: false,
        filename: `${reportId}.png`,
        error: `Static report not found: ${reportId}`,
      };
    }

    const endpointData = this.prepareStaticEndpoint(report, params);
    return this.downloadReport(endpointData);
  }

  // ===== Utility Methods =====

  /**
   * Check if a report endpoint is available
   */
  async checkEndpointAvailability(url: string): Promise<boolean> {
    return reportApiService.checkAvailability(url);
  }

  /**
   * Get report metadata
   */
  async getReportMetadata(endpointData: ReportEndpointData): Promise<{
    size: number;
    type: string;
    lastModified?: string;
  }> {
    return reportApiService.getReportMetadata(endpointData.url);
  }

  // ===== Cleanup =====

  cleanupBlobUrl(blobUrl: string): void {
    cleanupBlobUrl(blobUrl);
  }

  /**
   * Clean up multiple blob URLs
   */
  cleanupBlobUrls(blobUrls: string[]): void {
    blobUrls.forEach(url => this.cleanupBlobUrl(url));
  }
}

// Singleton instance
export const reportService = new ReportService();