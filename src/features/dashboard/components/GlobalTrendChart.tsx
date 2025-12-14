// ============================================================================
// FILE: src/features/dashboard/components/GlobalTrendChart.tsx
// ============================================================================
import ChartContainer from "@/components/charts/ChartContainer";
import { useTimeSeriesGlobal } from "@/services/queries/analyticsQueries";
import type { GlobalTimeSeriesResponse } from "@/features/countries/types/geographical";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";
import { THEME_COLORS } from "@/config/theme";
import { CHART_CONFIG } from "@/config/chart.config";

export default function GlobalTrendChart() {
    const { data, isLoading, error, refetch } = useTimeSeriesGlobal();

    const timeSeriesData = (data as GlobalTimeSeriesResponse)?.data || [];

    // Get last 30 days
    const last30Days = timeSeriesData.slice(-30);

    return (
        <ChartContainer
            title="Global COVID-19 Trend"
            description="Confirmed cases over the last 30 days"
            isLoading={isLoading}
            error={error?.message}
            onRetry={refetch}
        >
            <ResponsiveContainer width="100%" height={CHART_CONFIG.dimensions.defaultHeight}>
                <AreaChart data={last30Days}>
                    <defs>
                        <linearGradient id="confirmedGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={THEME_COLORS.metrics.confirmed} stopOpacity={0.3} />
                            <stop offset="95%" stopColor={THEME_COLORS.metrics.confirmed} stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" opacity={0.3} />
                    <XAxis
                        dataKey="observationdate"
                        className="text-xs"
                        tickFormatter={(value) =>
                            new Date(value).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                            })
                        }
                        interval="preserveStartEnd"
                    />
                    <YAxis
                        className="text-xs"
                        tickFormatter={(value) => {
                            if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
                            if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
                            return value.toString();
                        }}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: "hsl(var(--popover))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "6px",
                        }}
                        labelFormatter={(value) => new Date(value).toLocaleDateString()}
                        formatter={(value: number) => [value.toLocaleString(), "Confirmed Cases"]}
                    />
                    <Area
                        type="monotone"
                        dataKey="confirmed"
                        stroke={THEME_COLORS.metrics.confirmed}
                        strokeWidth={2}
                        fill="url(#confirmedGradient)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </ChartContainer>
    );
}
