// ============================================================================
// FILE: src/types/analytics.types.ts
// ============================================================================

// =======================
// Time Series
// =======================
export interface TimeSeriesData {
  observationdate: string;
  Confirmed: number;
  Deaths: number;
  Recovered: number;
  Active: number;
}

// =======================
// Prediction
// =======================
export interface PredictionData {
  date: string;
  actual?: number;
  predicted?: number;
}

export interface PredictionResponse {
  status: string;
  country: string;
  days_predicted: number;
  predictions: Record<string, number>;
  last_actual_date: string;
  last_actual_value: number;
}

// =======================
// Chart Metrics (UI layer)
// =======================
export interface ChartMetric {
  key: string;
  label: string;
  color: string;
  enabled: boolean;
}

// =======================
// Anomaly Detection (NEW)
// =======================
export interface AnomalyItem {
  country: string;
  confirmed: number;
  deaths: number;
  recovered: number;
  AnomalyScore: number;
  IsAnomaly: boolean;
}

export interface AnomalyResponse {
  status: string;
  metric: string;
  total_anomalies: number;
  anomalies: AnomalyItem[];
}

// =======================
// K-Means Clustering
// =======================
export interface ClusterItem {
  cluster_id: number;
  num_countries: number;
  avg_confirmed: number;
  avg_deaths: number;
  avg_cfr: number;
  countries: string[];
}

export interface ClusteringResponse {
  clusters: ClusterItem[];
}

// =======================
// Resilience Index
// =======================
export interface ResilienceItem {
  country: string;
  confirmed: number;
  cfr: number;
  recoveryrate: number;
  ResilienceIndex: number;
}

export interface ResilienceResponse {
  status: string;
  top_countries: ResilienceItem[];
  bottom_countries: ResilienceItem[];
}
