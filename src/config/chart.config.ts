// ============================================================================
// FILE: src/config/chart.config.ts (ENHANCED)
// ============================================================================
import { THEME_COLORS } from './theme';

export const CHART_CONFIG = {
  colors: THEME_COLORS.metrics,

  animation: {
    duration: 750,
    easing: 'ease-in-out' as const,
  },

  responsive: {
    minHeight: 300,
    maxHeight: 600,
  },

  dimensions: {
    defaultHeight: 400,
    smallHeight: 300,
    mediumHeight: 500,
    largeHeight: 600,
    extraLargeHeight: 800,
    defaultWidth: '100%' as const,
  },

  stroke: {
    hairline: 0.5,
    thin: 1,
    normal: 2,
    thick: 3,
    extraThick: 4,
  },

  font: {
    tiny: 9,
    small: 10,
    normal: 12,
    medium: 14,
    large: 16,
  },

  margins: {
    none: { top: 0, right: 0, left: 0, bottom: 0 },
    compact: { top: 10, right: 10, left: 10, bottom: 10 },
    default: { top: 20, right: 30, left: 20, bottom: 20 },
    comfortable: { top: 20, right: 40, left: 40, bottom: 30 },
    spacious: { top: 30, right: 50, left: 50, bottom: 40 },
  },

  opacity: {
    transparent: 0,
    faint: 0.1,
    light: 0.3,
    medium: 0.5,
    strong: 0.7,
    heavy: 0.9,
    opaque: 1,
  },

  radius: {
    none: 0,
    small: 2,
    medium: 4,
    large: 8,
  },

  spacing: {
    none: 0,
    tight: 2,
    normal: 5,
    comfortable: 10,
    spacious: 20,
  },

  gradients: THEME_COLORS.gradients,
} as const;

export const RECHARTS_THEME = {
  grid: {
    strokeDasharray: '3 3' as const,
    strokeOpacity: 0.3,
  },
  tooltip: {
    contentStyle: {
      backgroundColor: 'hsl(var(--popover))',
      border: '1px solid hsl(var(--border))',
      borderRadius: '6px',
    },
  },
  axis: {
    fontSize: 12,
    fontFamily: 'inherit',
  },
} as const;

