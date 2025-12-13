// ============================================================================
// FILE: src/config/theme/colors.config.ts
// THEME COLOR CENTRALIZATION - Single Source of Truth
// ============================================================================

/**
 * Centralized color configuration for the entire application.
 * ALL colors must be defined here. Zero hardcoded colors in components.
 */
export const THEME_COLORS = {
    // COVID Metrics - Primary data visualization
    metrics: {
        confirmed: '#3b82f6',  // Blue
        deaths: '#ef4444',     // Red
        recovered: '#22c55e',  // Green
        active: '#f97316',     // Orange
    },

    // Chart Series - For multi-series charts
    chart: {
        series1: '#8884d8',  // Purple-blue
        series2: '#82ca9d',  // Teal
        series3: '#ffc658',  // Yellow
        series4: '#ff7300',  // Orange
        series5: '#0088fe',  // Bright blue
        series6: '#ff0000',  // Red
        series7: '#00ff00',  // Green
    },

    // Semantic Colors - UI states
    semantic: {
        success: '#22c55e',    // Green
        error: '#ef4444',      // Red
        warning: '#f97316',    // Orange
        info: '#3b82f6',       // Blue
        neutral: '#6b7280',    // Gray
    },

    // Advanced Insights - Specialized visualizations
    insights: {
        // Resilience Quadrant
        safeHaven: '#2ecc71',      // Green
        survivors: '#3498db',       // Blue
        overwhelmed: '#f1c40f',     // Yellow
        collapseZone: '#e74c3c',    // Red

        // Healthcare & Thresholds
        baseline: '#16a34a',        // Dark green
        threshold: '#ef4444',       // Red
        warning: '#f97316',         // Orange

        // Additional
        penetrationHigh: '#166534', // Dark green
        penetrationLow: '#4682b4',  // Steel blue
        bubble: '#fde047',          // Yellow-300
    },

    // Gradients - For area charts and backgrounds
    gradients: {
        confirmed: {
            start: '#3b82f6',
            end: '#1e40af',
        },
        deaths: {
            start: '#ef4444',
            end: '#991b1b',
        },
        recovered: {
            start: '#22c55e',
            end: '#15803d',
        },
        active: {
            start: '#f97316',
            end: '#c2410c',
        },
    },

    // Alternative metric colors (for variety)
    metricsAlt: {
        recovered: '#10b981',  // Emerald
        active: '#f59e0b',     // Amber
    },

    // Geographic Regions - For region-based visualizations
    regions: {
        europe: '#3b82f6',      // Blue
        asia: '#f97316',        // Orange
        africa: '#22c55e',      // Green
        americas: '#ef4444',    // Red
        northAmerica: '#ef4444', // Red
        southAmerica: '#ec4899', // Pink
        oceania: '#a855f7',     // Purple
        other: '#94a3b8',       // Grey
    },
} as const;

/**
 * Type-safe color accessor
 */
export type ThemeColor = typeof THEME_COLORS;

/**
 * Helper function to get metric color by name
 */
export const getMetricColor = (metric: string): string => {
    const metricLower = metric.toLowerCase();
    const metricMap: Record<string, string> = {
        confirmed: THEME_COLORS.metrics.confirmed,
        deaths: THEME_COLORS.metrics.deaths,
        recovered: THEME_COLORS.metrics.recovered,
        active: THEME_COLORS.metrics.active,
    };
    return metricMap[metricLower] || THEME_COLORS.metrics.confirmed;
};

/**
 * Get chart series colors as array
 */
export const getChartSeriesColors = (): string[] => {
    return Object.values(THEME_COLORS.chart);
};

/**
 * Get gradient colors for metric
 */
export const getMetricGradient = (metric: string): { start: string; end: string } => {
    const metricLower = metric.toLowerCase();
    const gradientMap: Record<string, { start: string; end: string }> = {
        confirmed: THEME_COLORS.gradients.confirmed,
        deaths: THEME_COLORS.gradients.deaths,
        recovered: THEME_COLORS.gradients.recovered,
        active: THEME_COLORS.gradients.active,
    };
    return gradientMap[metricLower] || THEME_COLORS.gradients.confirmed;
};

/**
 * Get region color by name
 */
export const getRegionColor = (region: string): string => {
    const regionLower = region.toLowerCase().replace(/\s+/g, '');
    const regionMap: Record<string, string> = {
        europe: THEME_COLORS.regions.europe,
        asia: THEME_COLORS.regions.asia,
        africa: THEME_COLORS.regions.africa,
        americas: THEME_COLORS.regions.americas,
        northamerica: THEME_COLORS.regions.northAmerica,
        southamerica: THEME_COLORS.regions.southAmerica,
        oceania: THEME_COLORS.regions.oceania,
        other: THEME_COLORS.regions.other,
        others: THEME_COLORS.regions.other,
    };
    return regionMap[regionLower] || THEME_COLORS.regions.other;
};
