// ============================================================================
// FILE: src/types/covid-api.types.ts
// ============================================================================

export interface CovidRecord {
    // Core Data
    observationdate: string;
    country: string;
    provincestate: string;
    last_update: string | null;

    // Metrics
    confirmed: number;
    deaths: number;
    recovered: number;
    active: number;

    // Computed Rates
    cfr: number;
    recoveryrate: number;
    activerate: number;

    // Temporal Info
    year: number;
    month: number;
    day: number;
    dayofweek: number;
    weekofyear: number;
    quarter: number;
    dayofyear: number;

    // Demographics & Geography
    population_2024: number | null;
    image_url: string | null;
    alpha2: string | null;
    alpha3: string | null;
    region: string | null;
    subregion: string | null;

    // Index signature for dynamic access
    [key: string]: string | number | null | boolean | undefined;
}
