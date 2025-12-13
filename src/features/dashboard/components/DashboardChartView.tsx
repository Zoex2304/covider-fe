// ============================================================================
// FILE: src/features/dashboard/components/DashboardChartView.tsx
// ============================================================================
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTimeSeriesGlobal } from "@/services/queries/analyticsQueries";
import LineChart from "@/components/charts/LineChart";
import AreaChart from "@/components/charts/AreaChart";
import LoadingSpinner from "@/components/feedback/LoadingSpinner";
import ErrorAlert from "@/components/feedback/ErrorAlert";
import type { GlobalTimeSeriesResponse } from "@/features/countries/types/geographical";
import { THEME_COLORS } from "@/config/theme";

export default function DashboardChartView() {
  const { data, isLoading, error, refetch } = useTimeSeriesGlobal();

  // Cast data
  const timeSeriesData = (data as GlobalTimeSeriesResponse)?.data || [];

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12">
          <LoadingSpinner text="Loading chart..." />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-6">
          <ErrorAlert message="Failed to load chart data" onRetry={refetch} />
        </CardContent>
      </Card>
    );
  }

  const chartData = timeSeriesData;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Global Trends</CardTitle>
        <CardDescription>COVID-19 cases over time</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="line">
          <TabsList className="mb-4">
            <TabsTrigger value="line">Line Chart</TabsTrigger>
            <TabsTrigger value="area">Area Chart</TabsTrigger>
          </TabsList>

          <TabsContent value="line">
            <LineChart
              data={chartData}
              lines={[
                { dataKey: "confirmed", name: "Confirmed", color: THEME_COLORS.metrics.confirmed },
                { dataKey: "deaths", name: "Deaths", color: THEME_COLORS.metrics.deaths },
                { dataKey: "recovered", name: "Recovered", color: THEME_COLORS.metrics.recovered },
              ]}
              xAxisKey="observationdate"
              xAxisFormatter={(value) =>
                new Date(value as string).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              }
            />
          </TabsContent>

          <TabsContent value="area">
            <AreaChart
              data={chartData}
              areas={[
                { dataKey: "confirmed", name: "Confirmed", color: THEME_COLORS.metrics.confirmed },
                { dataKey: "deaths", name: "Deaths", color: THEME_COLORS.metrics.deaths },
                { dataKey: "recovered", name: "Recovered", color: THEME_COLORS.metrics.recovered },
              ]}
              xAxisKey="observationdate"
              xAxisFormatter={(value) =>
                new Date(value as string).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              }
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
