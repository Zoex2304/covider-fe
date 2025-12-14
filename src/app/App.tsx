// ============================================================================
// FILE: src/app/App.tsx (UPDATED with Advanced Analytics route)
// ============================================================================
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "./providers/ThemeProvider";
import { AppToaster } from "@/components/ui/sonner-provider";
import { CACHE_CONFIG } from "@/config/cache.config";

import MainLayout from "@/components/layout/MainLayout";
import DashboardPage from "@/features/dashboard/DashboardPage";
import AnalyticsPage from "@/features/analytics/AnalyticsPage";
import AdvancedAnalyticsPage from "@/features/advanced-analytics/AdvancedAnalyticsPage";
import DataTablesPage from "@/features/data-tables/DataTablesPage";
import CountriesPage from "@/features/countries/CountriesPage";
import ReportsPage from "@/features/reports/ReportsPage";
import AdvancedInsightsPage from "@/features/advanced-insights/AdvancedInsightsPage";

/**
 * Optimized QueryClient configuration for visual analytics
 * 
 * Strategy: Aggressive in-memory caching with 1-hour TTL
 * - Data is fetched once per parameter set
 * - Navigation between pages uses cached data (instant)
 * - Cache expires after 1 hour
 * - Manual refresh available via invalidateQueries
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data stays fresh for 1 hour (no refetch during this time)
      staleTime: CACHE_CONFIG.STATIC_DATA_STALE_TIME,

      // Data stays in memory for 1 hour after last use (gcTime = garbage collection time)
      gcTime: CACHE_CONFIG.STATIC_DATA_GC_TIME,

      // Disable automatic refetching to prevent redundant requests
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      refetchOnMount: false,

      // Only retry once on failure
      retry: 1,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="system" storageKey="covid-dashboard-theme">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="advanced-analytics" element={<AdvancedAnalyticsPage />} />
              <Route path="data-tables" element={<DataTablesPage />} />
              <Route path="countries" element={<CountriesPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="advanced-insights" element={<AdvancedInsightsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>

        {/* FIXED: use AppToaster instead of Toaster */}
        <AppToaster />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
