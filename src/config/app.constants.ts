/**
 * ============================================================================
 * FILE: src/config/app.constants.ts
 * ============================================================================
 * Application-wide constants
 * Centralized configuration for pagination, timing, limits, and thresholds
 */

export const APP_CONSTANTS = {
    /**
     * Pagination configuration
     */
    pagination: {
        defaultPageSize: 20,
        pageSizeOptions: [10, 20, 30, 40, 50] as const,
        maxPageSize: 100,
    },

    /**
     * Timing and delays (in milliseconds)
     */
    timing: {
        debounceDelay: 300,
        searchDebounce: 500,
        toastDuration: 3000,
        tooltipDelay: 200,
        animationDuration: 200,
    },

    /**
     * Data limits and thresholds
     */
    limits: {
        maxSearchResults: 100,
        maxChartDataPoints: 1000,
        maxFileSize: 5 * 1024 * 1024, // 5MB
        maxCountriesSelection: 10,
    },

    /**
     * Feature-specific options
     */
    options: {
        predictionDays: [7, 14, 30] as const,
        topCountries: [10, 20, 30, 50] as const,
    },
} as const;

/**
 * Type helpers for better TypeScript support
 */
export type PageSizeOption = typeof APP_CONSTANTS.pagination.pageSizeOptions[number];
export type PredictionDaysOption = typeof APP_CONSTANTS.options.predictionDays[number];
export type TopCountriesOption = typeof APP_CONSTANTS.options.topCountries[number];
