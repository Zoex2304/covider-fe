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
    CFRBubbleResponse
} from '../types';

export function useAdvancedInsights() {
    const healthcareCollapse = (country: string) => useQuery({
        queryKey: ['healthcare-collapse', country],
        queryFn: async () => {
            const { data } = await apiClient.get<HealthcareCollapseResponse>(API_ENDPOINTS.HEALTHCARE_COLLAPSE, {
                params: { country, format: 'json' }
            });
            return data;
        },
        enabled: !!country,
    });

    const doublingTimeEvolution = (countries: string) => useQuery({
        queryKey: ['doubling-time-evolution', countries],
        queryFn: async () => {
            const { data } = await apiClient.get<DoublingTimeResponse>(API_ENDPOINTS.DOUBLING_TIME_EVOLUTION, {
                params: { countries, format: 'json' }
            });
            return data;
        },
        enabled: !!countries,
    });

    const mortalityBurden2025 = (top_n: number = 25) => useQuery({
        queryKey: ['mortality-burden-2025', top_n],
        queryFn: async () => {
            const { data } = await apiClient.get<MortalityBurdenResponse>(API_ENDPOINTS.MORTALITY_BURDEN_2025, {
                params: { top_n, format: 'json' }
            });
            return data;
        },
    });

    const wavePeriodicity = (country: string) => useQuery({
        queryKey: ['wave-periodicity', country],
        queryFn: async () => {
            const { data } = await apiClient.get<WavePeriodicityResponse>(API_ENDPOINTS.WAVE_PERIODICITY, {
                params: { country, format: 'json' }
            });
            return data;
        },
        enabled: !!country,
    });

    const resilienceQuadrant = () => useQuery({
        queryKey: ['resilience-quadrant'],
        queryFn: async () => {
            const { data } = await apiClient.get<ResilienceQuadrantResponse>(API_ENDPOINTS.RESILIENCE_QUADRANT, {
                params: { format: 'json' }
            });
            return data;
        },
    });

    const infectionPenetration = (top_n: number = 30) => useQuery({
        queryKey: ['infection-penetration', top_n],
        queryFn: async () => {
            const { data } = await apiClient.get<InfectionPenetrationResponse>(API_ENDPOINTS.INFECTION_PENETRATION, {
                params: { top_n, format: 'json' }
            });
            return data;
        },
    });

    const normalizedWaves = (countries: string) => useQuery({
        queryKey: ['normalized-waves', countries],
        queryFn: async () => {
            const { data } = await apiClient.get<NormalizedWavesResponse>(API_ENDPOINTS.NORMALIZED_WAVES, {
                params: { countries, format: 'json' }
            });
            return data;
        },
        enabled: !!countries,
    });

    const cfrPopulationBubble = () => useQuery({
        queryKey: ['cfr-population-bubble'],
        queryFn: async () => {
            const { data } = await apiClient.get<CFRBubbleResponse>(API_ENDPOINTS.CFR_POPULATION_BUBBLE, {
                params: { format: 'json' }
            });
            return data;
        },
    });

    return {
        healthcareCollapse,
        doublingTimeEvolution,
        mortalityBurden2025,
        wavePeriodicity,
        resilienceQuadrant,
        infectionPenetration,
        normalizedWaves,
        cfrPopulationBubble,
    };
}
