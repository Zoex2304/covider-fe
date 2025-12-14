import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/services/api/client';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import type {
    HealthcareCollapseResponse,
    DoublingTimeResponse,
    MortalityBurdenResponse,
    WavePeriodicityResponse,
    ResilienceQuadrantResponse,
    InfectionPenetrationResponse,
    NormalizedWavesResponse,
    CFRBubbleResponse,
    AvailableCountriesResponse,
    HealthcareSystemPerformanceResponse,
    RecoverySpeedRankingResponse,
    RecoveryVsHealthcareResponse,
    PopulationImpactAnalysisResponse,
    AdvancedInsightsCountriesListResponse,
    SimilarPopulationCountriesResponse
} from '../types';

export function useAdvancedInsights() {
    // Helper config to disable timeouts for heavy computation endpoints
    const noTimeoutConfig = { timeout: 0 };

    const useHealthcareCollapse = (country: string) => useQuery({
        queryKey: ['healthcare-collapse', country],
        queryFn: async () => {
            const { data } = await apiClient.get<HealthcareCollapseResponse>(API_ENDPOINTS.HEALTHCARE_COLLAPSE, {
                params: { country, format: 'json' },
                ...noTimeoutConfig
            });
            return data;
        },
        enabled: !!country,
    });

    const useDoublingTimeEvolution = (countries: string) => useQuery({
        queryKey: ['doubling-time-evolution', countries],
        queryFn: async () => {
            const { data } = await apiClient.get<DoublingTimeResponse>(API_ENDPOINTS.DOUBLING_TIME_EVOLUTION, {
                params: { countries, format: 'json' },
                ...noTimeoutConfig
            });
            return data;
        },
        enabled: !!countries,
    });

    const useMortalityBurden2025 = (top_n: number = 25) => useQuery({
        queryKey: ['mortality-burden-2025', top_n],
        queryFn: async () => {
            const { data } = await apiClient.get<MortalityBurdenResponse>(API_ENDPOINTS.MORTALITY_BURDEN_2025, {
                params: { top_n, format: 'json' },
                ...noTimeoutConfig
            });
            return data;
        },
    });

    const useWavePeriodicity = (country: string) => useQuery({
        queryKey: ['wave-periodicity', country],
        queryFn: async () => {
            const { data } = await apiClient.get<WavePeriodicityResponse>(API_ENDPOINTS.WAVE_PERIODICITY, {
                params: { country, format: 'json' },
                ...noTimeoutConfig
            });
            return data;
        },
        enabled: !!country,
    });

    const useResilienceQuadrant = () => useQuery({
        queryKey: ['resilience-quadrant'],
        queryFn: async () => {
            const { data } = await apiClient.get<ResilienceQuadrantResponse>(API_ENDPOINTS.RESILIENCE_QUADRANT, {
                params: { format: 'json' },
                ...noTimeoutConfig
            });
            return data;
        },
    });

    const useInfectionPenetration = (top_n: number = 30) => useQuery({
        queryKey: ['infection-penetration', top_n],
        queryFn: async () => {
            const { data } = await apiClient.get<InfectionPenetrationResponse>(API_ENDPOINTS.INFECTION_PENETRATION, {
                params: { top_n, format: 'json' },
                ...noTimeoutConfig
            });
            return data;
        },
    });

    const useNormalizedWaves = (countries: string) => useQuery({
        queryKey: ['normalized-waves', countries],
        queryFn: async () => {
            const { data } = await apiClient.get<NormalizedWavesResponse>(API_ENDPOINTS.NORMALIZED_WAVES, {
                params: { countries, format: 'json' },
                ...noTimeoutConfig
            });
            return data;
        },
        enabled: !!countries,
    });

    const useCfrPopulationBubble = () => useQuery({
        queryKey: ['cfr-population-bubble'],
        queryFn: async () => {
            const { data } = await apiClient.get<CFRBubbleResponse>(API_ENDPOINTS.CFR_POPULATION_BUBBLE, {
                params: { format: 'json' },
                ...noTimeoutConfig
            });
            return data;
        },
    });

    const useAvailableCountries = (includeStats: boolean = false) => useQuery({
        queryKey: ['available-countries', includeStats],
        queryFn: async () => {
            const { data } = await apiClient.get<AvailableCountriesResponse>(API_ENDPOINTS.AVAILABLE_COUNTRIES, {
                params: { include_stats: includeStats },
                // Should also apply here? Maybe not strictly needed but safe to add if backend is slow.
                ...noTimeoutConfig
            });
            return data;
        },
    });

    const useHealthcareSystemPerformance = (top_n: number = 10) => useQuery({
        queryKey: ['healthcare-system-performance', top_n],
        queryFn: async () => {
            const { data } = await apiClient.get<HealthcareSystemPerformanceResponse>(API_ENDPOINTS.HEALTHCARE_SYSTEM_PERFORMANCE, {
                params: { top_n, format: 'json' },
                ...noTimeoutConfig
            });
            return data;
        },
    });

    const useRecoverySpeedRanking = (top_n: number = 10) => useQuery({
        queryKey: ['recovery-speed-ranking', top_n],
        queryFn: async () => {
            const { data } = await apiClient.get<RecoverySpeedRankingResponse>(API_ENDPOINTS.RECOVERY_SPEED_RANKING, {
                params: { top_n, format: 'json' },
                ...noTimeoutConfig
            });
            return data;
        },
    });

    const useRecoveryVsHealthcare = (top_n: number = 15) => useQuery({
        queryKey: ['recovery-vs-healthcare', top_n],
        queryFn: async () => {
            const { data } = await apiClient.get<RecoveryVsHealthcareResponse>(API_ENDPOINTS.RECOVERY_VS_HEALTHCARE, {
                params: { top_n, format: 'json' },
                ...noTimeoutConfig
            });
            return data;
        },
    });

    const usePopulationImpactAnalysis = () => useQuery({
        queryKey: ['population-impact-analysis'],
        queryFn: async () => {
            const { data } = await apiClient.get<PopulationImpactAnalysisResponse>(API_ENDPOINTS.POPULATION_IMPACT_ANALYSIS, {
                params: { format: 'json' },
                ...noTimeoutConfig
            });
            return data;
        },
    });

    const useAdvancedInsightsCountriesList = () => useQuery({
        queryKey: ['advanced-insights-countries-list'],
        queryFn: async () => {
            const { data } = await apiClient.get<AdvancedInsightsCountriesListResponse>(API_ENDPOINTS.ADVANCED_INSIGHTS_COUNTRIES_LIST);
            return data;
        },
    });

    const useSimilarPopulationCountries = (params: {
        country: string;
        tolerance_pct?: number;
        population_base_year?: number;
        year_filter?: string;
        primary_metric?: string;
        sort_order?: string;
        top_n?: number;
        include_temporal?: boolean;
    }) => useQuery({
        queryKey: ['similar-population-countries', params],
        queryFn: async () => {
            const queryParams: Record<string, string> = {
                country: params.country,
                ...(params.tolerance_pct && { tolerance_pct: params.tolerance_pct.toString() }),
                ...(params.population_base_year && { population_base_year: params.population_base_year.toString() }),
                ...(params.year_filter && { year_filter: params.year_filter }),
                ...(params.primary_metric && { primary_metric: params.primary_metric }),
                ...(params.sort_order && { sort_order: params.sort_order }),
                ...(params.top_n && { top_n: params.top_n.toString() }),
                ...(params.include_temporal !== undefined && { include_temporal: params.include_temporal.toString() }),
            };
            const { data } = await apiClient.get<SimilarPopulationCountriesResponse>(
                API_ENDPOINTS.VISUALIZATION_WITH_PARAMS(API_ENDPOINTS.SIMILAR_POPULATION_COUNTRIES, queryParams)
            );
            return data;
        },
        enabled: !!params.country,
    });

    return {
        useHealthcareCollapse,
        useDoublingTimeEvolution,
        useMortalityBurden2025,
        useWavePeriodicity,
        useResilienceQuadrant,
        useInfectionPenetration,
        useNormalizedWaves,
        useAvailableCountries,
        useHealthcareSystemPerformance,
        useRecoverySpeedRanking,
        useRecoveryVsHealthcare,
        usePopulationImpactAnalysis,
        useAdvancedInsightsCountriesList,
        useSimilarPopulationCountries,
        cfrPopulationBubble: useCfrPopulationBubble,
    };
}
