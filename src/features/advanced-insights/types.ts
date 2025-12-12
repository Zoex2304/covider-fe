// ============================================================================
// FILE: src/features/advanced-insights/types.ts
// ============================================================================

export interface APIResponse<T> {
    status: string;
    data: T;
    [key: string]: any;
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
        "Survivors": number;
        "Overwhelmed": number;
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
