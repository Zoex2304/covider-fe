// ============================================================================
// FILE: src/features/reports/services/reportApiService.ts
// API communication layer for report operations
// ============================================================================

import { apiClient } from "@/services/api/client";
import type { ReportEndpointData, ReportMetadata } from "../types";
import { API_TIMEOUT } from "../constants/reportConfigs";
import { getErrorMessage } from "../utils";

export class ReportApiService {
  /**
   * Fetch report as blob
   */
  async fetchReportBlob(endpointData: ReportEndpointData): Promise<Blob> {
    try {
      const response = await apiClient.get(endpointData.url, {
        responseType: "blob",
        timeout: API_TIMEOUT,
      });

      if (!response.data) {
        throw new Error("No data received from server");
      }

      return new Blob([response.data], { type: "image/png" });
    } catch (error) {
      throw new Error(`Failed to fetch report: ${getErrorMessage(error)}`);
    }
  }

  /**
   * Get report metadata using HEAD request
   */
  async getReportMetadata(url: string): Promise<ReportMetadata> {
    try {
      const response = await fetch(url, { method: "HEAD" });

      if (!response.ok) {
        throw new Error("Failed to fetch report metadata");
      }

      return {
        size: parseInt(response.headers.get("content-length") || "0", 10),
        type: response.headers.get("content-type") || "image/png",
        lastModified: response.headers.get("last-modified") || undefined,
      };
    } catch (error) {
      throw new Error(`Failed to get metadata: ${getErrorMessage(error)}`);
    }
  }

  /**
   * Check if report endpoint is available
   */
  async checkAvailability(url: string): Promise<boolean> {
    try {
      const response = await fetch(url, { method: "HEAD" });
      return response.ok;
    } catch {
      return false;
    }
  }
}

// Singleton instance
export const reportApiService = new ReportApiService();
