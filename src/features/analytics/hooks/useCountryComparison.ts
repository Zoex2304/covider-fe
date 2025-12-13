// ============================================================================
// FILE: src/features/analytics/hooks/useCountryComparison.ts
// ============================================================================
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/services/api/client';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { ComparisonDataTransformer, type TransformedComparisonData } from '../services/ComparisonDataTransformer';
import type { CompareCountriesResponse } from '@/features/countries/types/geographical';

// ============================================================================
// CUSTOM HOOK
// Responsibility: Fetch and transform country comparison data
// ============================================================================
export function useCountryComparison(
  countries: string[],
  metric: 'confirmed' | 'deaths' | 'recovered' | 'active'
) {
  const transformer = new ComparisonDataTransformer();

  return useQuery<TransformedComparisonData>({
    queryKey: ['comparison', countries, metric],
    queryFn: async () => {
      // Build query string
      const queryString = countries.map(c => `countries=${c}`).join('&');

      // Fetch data
      const response = await apiClient.get<CompareCountriesResponse>(
        `${API_ENDPOINTS.COMPARE_COUNTRIES}?${queryString}`
      );

      // DEBUG: Log raw API response
      console.log('🔍 useCountryComparison - Full Response:', response);
      console.log('🔍 useCountryComparison - response.data:', response.data);
      console.log('🔍 useCountryComparison - response.data.data:', response.data.data);

      // Transform for bar chart (response.data is the API response object)
      const transformed = transformer.transformForBarChart(response.data.data, metric);

      // DEBUG: Log transformed data
      console.log('🔍 useCountryComparison - Transformed:', transformed);

      return transformed;
    },
    enabled: countries.length > 0,
  });
}
