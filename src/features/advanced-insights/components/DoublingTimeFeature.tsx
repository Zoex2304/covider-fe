import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { useAdvancedInsights } from "../hooks/useAdvancedInsights";
import { Label } from "@/components/ui/label";
import InsightContainer from "./InsightContainer";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import { MultiSelectCountry } from "./MultiSelectCountry";
import { CustomChartTooltip } from "./CustomChartTooltip";
import { ChartSkeleton } from "./ChartSkeleton";
import type { MultiCountryState } from "../types/feature-states.types";
import type { CountryStats } from "../types";
import { getChartSeriesColors, THEME_COLORS } from "@/config/theme";
import { CHART_CONFIG } from '@/config/chart.config';

const COLORS = getChartSeriesColors();

interface FeatureProps {
  isVisible: boolean;
  onNext: () => void;
  onPrev: () => void;
  state: MultiCountryState;
}

export default function DoublingTimeFeature({
  isVisible,
  onNext,
  onPrev,
  state,
}: FeatureProps) {
  const { countries, setCountries } = state;
  const { useDoublingTimeEvolution, useAvailableCountries } = useAdvancedInsights();
  const { data, isLoading } = useDoublingTimeEvolution(countries);
  const { data: countriesData } = useAvailableCountries();

  // Parse comma-separated string to array for MultiSelect
  const selectedCountries = useMemo(() => {
    return countries
      ? countries
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
      : [];
  }, [countries]);

  const handleCountriesChange = (newSelected: string[]) => {
    setCountries(newSelected.join(","));
  };

  // Extract list of all available countries strings
  const allCountries = useMemo(() => {
    if (!countriesData?.countries) return [];
    if (typeof countriesData.countries[0] === "string") {
      return countriesData.countries as string[];
    }
    return (countriesData.countries as CountryStats[]).map((c) => c.name);
  }, [countriesData]);

  const chartData = useMemo(() => {
    if (!data?.data) return [];

    const countryNames = Object.keys(data.data);
    if (countryNames.length === 0) return [];

    const dateMap = new Map<string, Record<string, number | string>>();

    countryNames.forEach((country) => {
      data.data[country].forEach((point) => {
        if (!dateMap.has(point.observationdate)) {
          dateMap.set(point.observationdate, {
            observationdate: point.observationdate,
          });
        }
        const entry = dateMap.get(point.observationdate);
        if (entry) {
          entry[country] = point.doubling_time_ma;
        }
      });
    });

    return Array.from(dateMap.values()).sort(
      (a, b) =>
        new Date(a.observationdate).getTime() -
        new Date(b.observationdate).getTime()
    );
  }, [data]);

  if (!isVisible) return null;

  const configContent = (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="countries-input">Comparison Countries</Label>

        <MultiSelectCountry
          options={allCountries}
          selected={selectedCountries}
          onChange={handleCountriesChange}
          placeholder="Select countries..."
        />

        <p className="text-xs text-muted-foreground">
          Type country names separated by commas.
        </p>
        <p className="text-xs text-muted-foreground">
          Available: {countriesData?.total_countries || "..."} countries.
        </p>
      </div>
      <div className="text-sm text-muted-foreground">
        <p>
          Tracks how many days it takes for cases to double. Higher is better
          (slower spread).
        </p>
      </div>
    </div>
  );

  const pngUrl = API_ENDPOINTS.VISUALIZATION_WITH_PARAMS(
    API_ENDPOINTS.DOUBLING_TIME_EVOLUTION,
    {
      countries,
      format: "chart",
    }
  );

  return (
    <InsightContainer
      title="Doubling Time Evolution"
      description="Comparative analysis of infection spread velocity across countries."
      configContent={configContent}
      pngUrl={pngUrl}
      onNext={onNext}
      onPrev={onPrev}
    >
      <div className="h-full w-full min-h-[600px]">
        {isLoading ? (
          <ChartSkeleton />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 20, right: 60, left: 20, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="observationdate"
                tickFormatter={(value) => new Date(value).toLocaleDateString()}
                angle={-45}
                textAnchor="end"
                height={80}
                tick={{ fontSize: CHART_CONFIG.font.normal }}
              />
              <YAxis
                domain={[0, "auto"]}
                label={{
                  value: "Days to Double",
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <Tooltip content={<CustomChartTooltip />} />
              <Legend verticalAlign="top" height={36} />

              <ReferenceLine
                y={7}
                stroke={THEME_COLORS.semantic.error}
                label={{
                  value: "Critical (<7d)",
                  position: "insideRight",
                  fill: THEME_COLORS.semantic.error,
                  dy: 10,
                  fontSize: CHART_CONFIG.font.small,
                }}
              />
              <ReferenceLine
                y={14}
                stroke={THEME_COLORS.semantic.warning}
                label={{
                  value: "Fast (14d)",
                  position: "insideRight",
                  fill: THEME_COLORS.semantic.warning,
                  dy: -10,
                  fontSize: CHART_CONFIG.font.small,
                }}
              />
              <ReferenceLine
                y={30}
                stroke={THEME_COLORS.insights.baseline}
                label={{
                  value: "Control (>30d)",
                  position: "insideRight",
                  fill: THEME_COLORS.insights.baseline,
                  dy: -20,
                  fontSize: CHART_CONFIG.font.small,
                }}
              />

              {data?.data &&
                Object.keys(data.data).map((country, index) => (
                  <Line
                    key={country}
                    type="monotone"
                    dataKey={country}
                    stroke={COLORS[index % COLORS.length]}
                    dot={false}
                    strokeWidth={CHART_CONFIG.stroke.normal}
                  />
                ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </InsightContainer>
  );
}


