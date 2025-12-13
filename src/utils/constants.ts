// ============================================================================
// FILE: src/utils/constants.ts
// ============================================================================
import { THEME_COLORS } from '@/config/theme';
import { APP_CONSTANTS } from '@/config/app.constants';

export const APP_NAME = "COVID-19 Dashboard";
export const APP_VERSION = "1.0.0";

export const DATE_FORMATS = {
  DISPLAY: "MMM dd, yyyy",
  API: "yyyy-MM-dd",
  FULL: "MMMM dd, yyyy HH:mm:ss",
} as const;

export const METRIC_LABELS = {
  Confirmed: "Confirmed Cases",
  Deaths: "Deaths",
  Recovered: "Recovered",
  Active: "Active Cases",
  CFR: "Case Fatality Rate",
  RecoveryRate: "Recovery Rate",
} as const;

export const METRIC_COLORS = THEME_COLORS.metrics;

/**
 * @deprecated Use APP_CONSTANTS.pagination.pageSizeOptions instead
 * Re-exported for backwards compatibility
 */
export const TABLE_PAGE_SIZES = APP_CONSTANTS.pagination.pageSizeOptions;

/**
 * @deprecated Use APP_CONSTANTS.options.predictionDays instead
 * Re-exported for backwards compatibility
 */
export const PREDICTION_DAYS_OPTIONS = APP_CONSTANTS.options.predictionDays;

/**
 * @deprecated Use APP_CONSTANTS.options.topCountries instead
 * Re-exported for backwards compatibility
 */
export const TOP_COUNTRIES_OPTIONS = APP_CONSTANTS.options.topCountries;
