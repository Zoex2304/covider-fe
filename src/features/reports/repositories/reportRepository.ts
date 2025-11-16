// ============================================================================
// FILE: src/features/reports/repositories/reportRepository.ts
// Data access layer for reports
// ============================================================================

import { STATIC_REPORTS, DYNAMIC_REPORTS } from "../constants/reportConfigs";
import type { Report, StaticReport, DynamicReport } from "../types";

export class ReportRepository {
  /**
   * Get all static reports
   */
  getStaticReports(): ReadonlyArray<StaticReport> {
    return STATIC_REPORTS;
  }

  /**
   * Get all dynamic reports
   */
  getDynamicReports(): ReadonlyArray<DynamicReport> {
    return DYNAMIC_REPORTS;
  }

  /**
   * Get all reports (static and dynamic)
   */
  getAllReports(): ReadonlyArray<Report> {
    return [...STATIC_REPORTS, ...DYNAMIC_REPORTS];
  }

  /**
   * Find report by ID
   */
  findById(id: string): Report | undefined {
    return this.getAllReports().find((report) => report.id === id);
  }

  /**
   * Find static report by ID
   */
  findStaticById(id: string): StaticReport | undefined {
    return STATIC_REPORTS.find((report) => report.id === id);
  }

  /**
   * Find dynamic report by ID
   */
  findDynamicById(id: string): DynamicReport | undefined {
    return DYNAMIC_REPORTS.find((report) => report.id === id);
  }

  /**
   * Check if report exists
   */
  exists(id: string): boolean {
    return this.findById(id) !== undefined;
  }

  /**
   * Get report count
   */
  getCount(): {
    static: number;
    dynamic: number;
    total: number;
  } {
    return {
      static: STATIC_REPORTS.length,
      dynamic: DYNAMIC_REPORTS.length,
      total: STATIC_REPORTS.length + DYNAMIC_REPORTS.length,
    };
  }
}

// Singleton instance
export const reportRepository = new ReportRepository();
