// ============================================================================
// FILE: src/features/reports/constants/reportConfigs.ts
// Centralized report configurations
// ============================================================================

import type { StaticReport, DynamicReport } from "../types";

export const STATIC_REPORTS: ReadonlyArray<StaticReport> = [
  {
    id: "time-series",
    title: "Time Series Report",
    description: "Global timeline visualization",
    endpoint: "/api/v1/visualizations/time-series-chart",
    type: "static",
  },
  {
    id: "geographical",
    title: "Geographical Report",
    description: "Top countries by cases",
    endpoint: "/api/v1/visualizations/geographical-chart",
    type: "static",
  },
  {
    id: "dashboard",
    title: "Dashboard Report",
    description: "Comprehensive overview",
    endpoint: "/api/v1/visualizations/dashboard",
    type: "static",
  },
  {
    id: "correlation",
    title: "Correlation Heatmap",
    description: "Metric correlations",
    endpoint: "/api/v1/visualizations/correlation-heatmap",
    type: "static",
  },
  // --- DINONAKTIFKAN KARENA SEHARUSNYA DINAMIS ---
  // {
  //   id: "comparison-timeline",
  //   title: "Comparison Timeline",
  //   description: "Country comparison over time",
  //   endpoint: "/api/v1/comparisons/timeline-chart",
  //   type: "static",
  // },
  // {
  //   id: "comparison-composition",
  //   title: "Case Composition",
  //   description: "Case distribution by type",
  //   endpoint: "/api/v1/comparisons/composition-chart",
  //   type: "static",
  // },
] as const;

export const DYNAMIC_REPORTS: ReadonlyArray<DynamicReport> = [
  {
    id: "wordcloud",
    title: "Word Cloud",
    description: "Dynamic word cloud visualization",
    baseEndpoint: "/api/v1/visualizations/wordcloud",
    type: "dynamic",
    paramConfigs: [
      {
        key: "date",
        label: "Date",
        type: "date",
        defaultValue: "2020-07-01", // Use date that has data
        required: true,
      },
      {
        key: "metric",
        label: "Metric",
        type: "select",
        options: [
          { value: "Confirmed", label: "Confirmed Cases" },
          { value: "Deaths", label: "Deaths" },
          { value: "Recovered", label: "Recovered" },
          { value: "Active", label: "Active Cases" },
        ],
        defaultValue: "Confirmed",
        required: true,
      },
    ],
  },
  {
    id: "anomalies",
    title: "Anomaly Detection",
    description: "Detect anomalies in COVID-19 data",
    baseEndpoint: "/api/v1/advanced-analytics/anomalies",
    type: "dynamic",
    paramConfigs: [
      {
        key: "metric",
        label: "Metric",
        type: "select",
        options: [
          { value: "Confirmed", label: "Confirmed Cases" },
          { value: "Deaths", label: "Deaths" },
          { value: "Recovered", label: "Recovered" },
        ],
        defaultValue: "Confirmed",
        required: true,
      },
      {
        key: "format",
        label: "Output Format",
        type: "select",
        options: [{ value: "chart", label: "Chart Image" }],
        defaultValue: "chart",
        required: true,
      },
    ],
  },
  {
    id: "clustering",
    title: "Country Clustering",
    description: "Cluster countries by COVID-19 patterns",
    baseEndpoint: "/api/v1/advanced-analytics/clustering",
    type: "dynamic",
    paramConfigs: [
      {
        key: "n_clusters",
        label: "Number of Clusters",
        type: "select",
        options: [
          { value: "3", label: "3 Clusters" },
          { value: "5", label: "5 Clusters" },
          { value: "7", label: "7 Clusters" },
        ],
        defaultValue: "5",
        required: true,
      },
      {
        key: "format",
        label: "Output Format",
        type: "select",
        options: [{ value: "chart", label: "Chart Image" }],
        defaultValue: "chart",
        required: true,
      },
    ],
  },
  {
    id: "epidemic-waves",
    title: "Epidemic Waves",
    description: "Identify epidemic waves for a country",
    baseEndpoint: "/api/v1/advanced-analytics/epidemic-waves/{country}",
    type: "dynamic",
    paramConfigs: [
      {
        key: "country",
        label: "Country",
        type: "input",
        defaultValue: "US",
        required: true,
      },
      {
        key: "format",
        label: "Output Format",
        type: "select",
        options: [{ value: "chart", label: "Chart Image" }],
        defaultValue: "chart",
        required: true,
      },
    ],
  },
  // --- DIPINDAHKAN DARI STATIC KE DYNAMIC ---
  {
    id: "comparison-timeline",
    title: "Comparison Timeline",
    description: "Country comparison over time",
    baseEndpoint: "/api/v1/comparisons/timeline-chart",
    type: "dynamic",
    paramConfigs: [
      {
        key: "countries",
        label: "Countries (comma-separated)",
        type: "input",
        defaultValue: "US,UK,India",
        required: true,
      },
      {
        key: "metric",
        label: "Metric",
        type: "select",
        options: [
          { value: "Confirmed", label: "Confirmed Cases" },
          { value: "Deaths", label: "Deaths" },
          { value: "Recovered", label: "Recovered" },
        ],
        defaultValue: "Confirmed",
        required: true,
      },
    ],
  },
  {
    id: "comparison-composition",
    title: "Case Composition",
    description: "Case distribution by type",
    baseEndpoint: "/api/v1/comparisons/composition-chart",
    type: "dynamic",
    paramConfigs: [
      {
        key: "n",
        label: "Number of Countries",
        type: "number",
        defaultValue: "15",
        required: false,
        min: 5,
        max: 30,
      },
    ],
  },
] as const;

export const API_TIMEOUT = 30000; // 30 seconds
export const DOWNLOAD_DELAY = 500; // Delay between batch downloads
export const BLOB_CLEANUP_DELAY = 1000; // Delay before cleaning up blob URLs