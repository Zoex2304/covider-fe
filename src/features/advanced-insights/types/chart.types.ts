// ===================================================================
// Shared Chart Component Types
// Use these for ALL chart tooltips, axis ticks, and custom shapes
// ===================================================================

/**
 * Axis tick component props (for CustomizedAxisTick)
 */
export interface ChartAxisTickProps {
    x?: number;
    y?: number;
    payload?: {
        value: string | number;
    };
}

/**
 * Chart tooltip payload item
 */
export interface ChartTooltipPayload<T = Record<string, unknown>> {
    name?: string;
    value?: number;
    dataKey?: string;
    color?: string;
    stroke?: string;
    fill?: string;
    payload?: T;
}

/**
 * Chart tooltip component props
 */
export interface ChartTooltipProps<T = Record<string, unknown>> {
    active?: boolean;
    payload?: ChartTooltipPayload<T>[];
    label?: string | number;
}

/**
 * Pie/Donut chart label props
 */
export interface ChartLabelProps {
    cx?: number;
    cy?: number;
    midAngle?: number;
    innerRadius?: number;
    outerRadius?: number;
    percent?: number;
    index?: number;
    name?: string;
    value?: number;
    [key: string]: unknown;
}

/**
 * Scatter chart shape props
 */
export interface ScatterShapeProps {
    cx?: number;
    cy?: number;
    fill?: string;
    payload?: Record<string, unknown>;
    [key: string]: unknown;
}
