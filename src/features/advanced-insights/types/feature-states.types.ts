// ============================================================================
// FILE: src/features/advanced-insights/types/feature-states.types.ts
// ============================================================================

export interface SingleCountryState {
    country: string;
    setCountry: (value: string) => void;
}

export interface MultiCountryState {
    countries: string;
    setCountries: (value: string) => void;
}

export interface TopNState {
    topN: number;
    setTopN: (value: number) => void;
}

export type EmptyState = Record<string, never>;

export type InsightFeatureState =
    | SingleCountryState
    | MultiCountryState
    | TopNState
    | EmptyState;

export interface InsightFeatureProps {
    isVisible: boolean;
    onNext: () => void;
    onPrev: () => void;
    state: InsightFeatureState;
}

export interface BaseFeatureProps<T extends InsightFeatureState> {
    isVisible: boolean;
    onNext: () => void;
    onPrev: () => void;
    state: T;
}
