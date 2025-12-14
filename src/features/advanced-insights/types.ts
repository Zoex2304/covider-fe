// ============================================================================
// FILE: src/features/advanced-insights/types.ts
// ============================================================================

export interface APIResponse<T> {
  status: string;
  data: T;
  [key: string]: unknown;
}

export interface HealthcareCollapseResponse {
  country: string;
  total_observations: number;
  collapse_points_detected: number;
  baseline_cfr: number;
  max_cfr: number;
  data: {
    country: string;
    date: string;
    cfr: number;
    cfr_ma: number;
    baseline_cfr: number;
    is_collapse: boolean;
    confirmed: number;
    deaths: number;
  }[];
}

export interface DoublingTimeResponse {
  countries: string[];
  data: {
    [countryName: string]: {
      observationdate: string;
      confirmed: number;
      growth_rate: number;
      doubling_time: number;
      doubling_time_ma: number;
    }[];
  };
}

export interface MortalityBurdenResponse {
  top_n: number;
  summary: {
    highest_burden: { country: string; mortality_per_100k: number };
    median_burden: number;
  };
  data: {
    country: string;
    total_deaths: number;
    population_2024: number;
    mortality_per_100k: number;
    mortality_per_million: number;
  }[];
}

export interface WavePeriodicityResponse {
  status: string;
  country: string;
  waves_detected: number;
  average_inter_wave_gap_days: number | null;
  waves_info: {
    wave_number: number;
    peak_date: string;
    peak_value: number;
    trough_date: string | null;
    trough_value: number | null;
    duration_days: number | null;
    inter_wave_gap: number | null;
  }[];
  daily_data: {
    date: string;
    value: number;
    wave_number: number | null;
  }[];
}

export interface ResilienceQuadrantResponse {
  total_countries: number;
  quadrant_distribution: {
    "Safe Havens": number;
    Survivors: number;
    Overwhelmed: number;
    "Collapse Zone": number;
  };
  data: {
    country: string;
    cases_per_million: number;
    deaths_per_million: number;
    quadrant: "Safe Havens" | "Survivors" | "Overwhelmed" | "Collapse Zone";
    population_2024: number;
  }[];
}

export interface InfectionPenetrationResponse {
  top_n: number;
  herd_immunity_threshold_pct: number;
  countries_above_threshold: number;
  data: {
    country: string;
    total_confirmed: number;
    population_2024: number;
    penetration_rate: number;
    herd_immunity_proxy: boolean;
  }[];
}

export interface NormalizedWavesResponse {
  countries: string[];
  data: {
    [countryName: string]: {
      observationdate: string;
      daily_new: number;
      daily_new_per_million: number;
      daily_new_per_million_ma: number;
    }[];
  };
}

export interface CFRBubbleResponse {
  total_countries: number;
  data: {
    country: string;
    population_2024: number;
    cfr: number;
    total_deaths: number;
    region?: string;
  }[];
}

export interface AvailableCountriesResponse {
  status: "success";
  total_countries: number;
  countries: string[] | CountryStats[];
}

export interface CountryStats {
  name: string;
  data_points: number;
  first_date: string;
  last_date: string;
  has_population_data: boolean;
  total_cases: number;
  total_deaths: number;
  population_2024: number;
}

export interface HealthcareSystemPerformanceResponse {
  status: string;
  methodology: {
    description: string;
    components: {
      metric: string;
      weight: string;
      rationale: string;
    }[];
    fairness_measures: string[];
  };
  total_countries_analyzed: number;
  top_performers: {
    country: string;
    avg_cfr: number;
    cfr_stability: number;
    recovery_rate_pct: number;
    cases_per_million: number;
    population_2024: number;
    total_cases: number;
    total_deaths: number;
    healthcare_index: number;
    performance_tier: string;
  }[];
  poor_performers: {
    country: string;
    avg_cfr: number;
    cfr_stability: number;
    recovery_rate_pct: number;
    cases_per_million: number;
    population_2024: number;
    total_cases: number;
    total_deaths: number;
    healthcare_index: number;
    performance_tier: string;
  }[];
  tier_distribution: {
    [key: string]: number;
  };
  global_statistics: {
    median_healthcare_index: number;
    avg_cfr: number;
    avg_recovery_rate: number;
    best_cfr: number;
    worst_cfr: number;
  };
}

export interface RecoverySpeedRankingResponse {
  fastest_countries: {
    country: string;
    avg_peak_to_trough_days: number;
    avg_recovery_rate_pct: number;
    waves_analyzed: number;
    population_2024: number;
    recovery_speed_score: number;
  }[];
  slowest_countries: {
    country: string;
    avg_peak_to_trough_days: number;
    avg_recovery_rate_pct: number;
    waves_analyzed: number;
    population_2024: number;
    recovery_speed_score: number;
  }[];
  statistics: {
    fastest_avg_time: number;
    slowest_avg_time: number;
    fastest_avg_rate: number;
    slowest_avg_rate: number;
    global_median_time: number;
    global_median_rate: number;
  };
  methodology: {
    description: string;
    metrics: string[];
    fairness_measures: string[];
  };
}

export interface RecoveryVsHealthcareResponse {
  status: string;
  analysis_type: string;
  total_countries: number;
  thresholds: {
    recovery_speed_median: number;
    healthcare_index_median: number;
  };
  elite_performers: {
    description: string;
    count: number;
    countries: RecoveryVsHealthcareCountry[];
  };
  fast_but_weak_healthcare: {
    description: string;
    count: number;
    countries: RecoveryVsHealthcareCountry[];
  };
  slow_but_strong_healthcare: {
    description: string;
    count: number;
    countries: RecoveryVsHealthcareCountry[];
  };
  needs_improvement: {
    description: string;
    count: number;
    countries: RecoveryVsHealthcareCountry[];
  };
}

export interface RecoveryVsHealthcareCountry {
  country: string;
  recovery_speed_score: number;
  avg_peak_to_trough_days: number;
  healthcare_index: number;
  avg_cfr: number;
  recovery_rate_pct: number;
}

export interface PopulationImpactAnalysisResponse {
  status: string;
  meta: {
    title: string;
    methodology: string;
    description: string;
  };
  visualization_meta: {
    x_axis: {
      data_key: string;
      scale: string;
      label: string;
      domain: (string | number)[];
    };
    y_axis: {
      data_key: string;
      scale: string;
      label: string;
      unit: string;
    };
    bubble_size: {
      data_key: string;
      label: string;
    };
    group_by: {
      data_key: string;
      type: string;
    };
    reference_lines: {
      y: number;
      label: string;
      stroke: string;
      stroke_dasharray: string;
      description: string;
    }[];
  };
  statistics: {
    correlation_coefficient: number;
    correlation_strength: string;
    interpretation: string;
    sample_size: number;
    statistics_summary: {
      highest_deaths_per_1m: number;
      lowest_deaths_per_1m: number;
      average_deaths_per_1m: number;
      median_deaths_per_1m: number;
      average_survival_rate: number;
    };
  };
  data: {
    country: string;
    continent: string;
    population_raw: number;
    log_population: number;
    total_deaths: number;
    total_cases: number;
    deaths_per_1m: number;
    survival_rate: number;
  }[];
}

export interface AdvancedInsightsCountriesListResponse {
  status: string;
  total_countries: number;
  countries: {
    name: string;
    description: string;
  }[];
}

export interface TargetCountry {
  name: string;
  population_2020: number;
  population_2021: number;
  population_2024: number;
  population_base_year: number;
  population_used_for_matching: number;
  flag_url: string;
  alpha2: string;
  alpha3: string;
  region: string;
  subregion: string;
  observation_date: string;
  year_filter_applied: string;
  keywords: string[];
}

export interface PandemicMetrics {
  confirmed: number;
  deaths: number;
  recovered: number;
  active: number;
  cases_per_million: number;
  deaths_per_million: number;
  recovery_rate: number;
  cfr: number;
}

export interface SimilarCountry {
  rank: number;
  country: string;
  population_2024: number;
  population_similarity_score: number;
  population_difference: number;
  population_difference_pct: number;
  pandemic_metrics: PandemicMetrics;
  primary_metric_value: number;
  flag_url: string;
}

export interface ComparisonInsights {
  average: number;
  median: number;
  min: number;
  max: number;
  std_dev: number;
  best_performer: {
    country: string;
    value: number;
  };
  worst_performer: {
    country: string;
    value: number;
  };
}

export interface SearchParameters {
  country: string;
  tolerance_pct: number;
  population_base_year: number;
  year_filter: string;
  primary_metric: string;
  sort_order: string;
  top_n: number;
  include_temporal: boolean;
  primary_metric_display: string;
}

export interface SimilarPopulationCountriesResponse {
  status: string;
  total_matches: number;
  population_range: {
    min: number;
    max: number;
  };
  target_country: TargetCountry;
  search_parameters: SearchParameters;
  similar_countries: SimilarCountry[];
  comparison_insights: ComparisonInsights;
}
