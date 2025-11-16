// ============================================================================
// FILE: src/features/reports/services/ReportOperationsService.ts
// ============================================================================
import { apiClient } from '@/services/api/client';
import { ReportDataTransformer } from './ReportDataTransformer';

// Define interfaces di sini karena export dari ReportDataTransformer bermasalah
export interface ReportEndpointData {
  url: string;
  filename: string;
  params: Record<string, string>;
}

export interface DownloadResult {
  success: boolean;
  filename: string;
  error?: string;
  blobUrl?: string;
}

export interface ViewResult {
  success: boolean;
  imageUrl?: string;
  error?: string;
}

// ============================================================================
// REPORT OPERATIONS SERVICE
// Responsibility: Handle report download and viewing operations
// ============================================================================
export class ReportOperationsService {
  private transformer: ReportDataTransformer;

  constructor() {
    this.transformer = new ReportDataTransformer();
  }

  /**
   * Download report as image
   */
  async downloadReport(
    endpointData: ReportEndpointData
  ): Promise<DownloadResult> {
    try {
      const response = await apiClient.get(endpointData.url, {
        responseType: 'blob',
        timeout: 30000, // 30 seconds timeout
      });

      if (!response.data) {
        throw new Error('No data received from server');
      }

      // Create blob and download
      const blob = new Blob([response.data], { type: 'image/png' });
      const blobUrl = window.URL.createObjectURL(blob);
      
      // Trigger download
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = endpointData.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up blob URL after a delay
      setTimeout(() => {
        window.URL.revokeObjectURL(blobUrl);
      }, 1000);

      return {
        success: true,
        filename: endpointData.filename,
        blobUrl,
      };
    } catch (error) {
      console.error('Download failed:', error);
      return {
        success: false,
        filename: endpointData.filename,
        error: this.getErrorMessage(error),
      };
    }
  }

  /**
   * Get report image for viewing
   */
  async viewReport(endpointData: ReportEndpointData): Promise<ViewResult> {
    try {
      const response = await apiClient.get(endpointData.url, {
        responseType: 'blob',
        timeout: 30000,
      });

      if (!response.data) {
        throw new Error('No image data received');
      }

      // Create object URL for viewing
      const blob = new Blob([response.data], { type: 'image/png' });
      const imageUrl = URL.createObjectURL(blob);

      return {
        success: true,
        imageUrl,
      };
    } catch (error) {
      console.error('View report failed:', error);
      return {
        success: false,
        error: this.getErrorMessage(error),
      };
    }
  }

  /**
   * Preview report without downloading
   */
  async previewReport(endpointData: ReportEndpointData): Promise<Blob> {
    const response = await apiClient.get(endpointData.url, {
      responseType: 'blob',
    });

    if (!response.data) {
      throw new Error('No preview data received');
    }

    return response.data;
  }

  /**
   * Get report metadata (file size, dimensions, etc.)
   */
  async getReportMetadata(endpointData: ReportEndpointData): Promise<{
    size: number;
    type: string;
    lastModified?: string;
  }> {
    const response = await fetch(endpointData.url, { method: 'HEAD' });
    
    if (!response.ok) {
      throw new Error('Failed to fetch report metadata');
    }

    return {
      size: parseInt(response.headers.get('content-length') || '0', 10),
      type: response.headers.get('content-type') || 'image/png',
      lastModified: response.headers.get('last-modified') || undefined,
    };
  }

  /**
   * Batch download multiple reports
   */
  async downloadMultipleReports(
    reports: ReportEndpointData[]
  ): Promise<DownloadResult[]> {
    const results: DownloadResult[] = [];

    for (const report of reports) {
      const result = await this.downloadReport(report);
      results.push(result);
      
      // Small delay between downloads to avoid overwhelming the server
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    return results;
  }

  /**
   * Clean up blob URLs to prevent memory leaks
   */
  cleanupBlobUrl(blobUrl: string): void {
    if (blobUrl.startsWith('blob:')) {
      URL.revokeObjectURL(blobUrl);
    }
  }

  /**
   * Extract error message from various error types
   */
  private getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }
    
    if (typeof error === 'string') {
      return error;
    }
    
    return 'An unknown error occurred';
  }

  // Getter for transformer
  getTransformer(): ReportDataTransformer {
    return this.transformer;
  }
}