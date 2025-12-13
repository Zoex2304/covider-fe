import { useMemo } from 'react';
import {
    ComposedChart,
    Line,
    Area,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    ReferenceLine,
    Scatter,
} from 'recharts';
import { useAdvancedInsights } from '../hooks/useAdvancedInsights';
import type { CountryStats } from '../types';
import { CountrySelector } from './CountrySelector';
import { Label } from "@/components/ui/label";
import InsightContainer from './InsightContainer';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { CustomChartTooltip } from './CustomChartTooltip';
import { ChartSkeleton } from './ChartSkeleton';
import { THEME_COLORS } from '@/config/theme';
import { CHART_CONFIG } from '@/config/chart.config';



interface FeatureProps {
    isVisible: boolean;
    onNext: () => void;
    onPrev: () => void;
    state: {
        country: string;
        setCountry: (v: string) => void;
    };
}

export default function HealthcareCollapseFeature({ isVisible, onNext, onPrev, state }: FeatureProps) {
    const { country, setCountry } = state;
    const { useHealthcareCollapse, useAvailableCountries } = useAdvancedInsights();
    const { data, isLoading } = useHealthcareCollapse(country);
    const { data: countriesData } = useAvailableCountries();

    const countryList = countriesData?.countries
        ? (typeof countriesData.countries[0] === 'string'
            ? countriesData.countries as string[]
            : (countriesData.countries as CountryStats[]).map(c => c.name))
        : ['Indonesia', 'Malaysia', 'Singapore', 'Thailand', 'Vietnam'];

    const chartData = useMemo(() => {
        if (!data?.data) return [];
        return data.data.map(item => ({
            ...item,
            collapse_cfr: item.is_collapse ? item.cfr_ma : null,
            collapse_y_val: item.is_collapse ? data.max_cfr * 1.1 : 0
        }));
    }, [data]);

    if (!isVisible) return null;

    const configContent = (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="country-select">Country</Label>
                <CountrySelector
                    value={country}
                    onChange={setCountry}
                    countries={countryList}
                />
            </div>
            <div className="text-sm text-muted-foreground">
                <p>Detects potential healthcare system collapse signals based on CFR anomalies relative to baseline.</p>
            </div>
        </div>
    );

    const pngUrl = API_ENDPOINTS.VISUALIZATION_WITH_PARAMS(API_ENDPOINTS.HEALTHCARE_COLLAPSE, {
        country,
        format: 'chart'
    });

    return (
        <InsightContainer
            title="Healthcare Collapse Detection"
            description="Early warning system for healthcare capacity overload based on Case Fatality Rate (CFR) drift."
            configContent={configContent}
            pngUrl={pngUrl}
            onNext={onNext}
            onPrev={onPrev}
            hasPrev={false}
            hasNext={true}
        >
            <div className="h-full w-full min-h-[600px]">
                {isLoading ? (
                    <ChartSkeleton />
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={chartData} margin={{ top: 20, right: 70, left: 20, bottom: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                                dataKey="date"
                                tickFormatter={(value) => new Date(value).toLocaleDateString()}
                                angle={-45}
                                textAnchor="end"
                                height={80}
                                tick={{ fontSize: CHART_CONFIG.font.normal }}
                            />
                            <YAxis yAxisId="left" label={{ value: 'CFR (%)', angle: -90, position: 'insideLeft' }} />
                            <YAxis yAxisId="right" orientation="right" label={{ value: 'Confirmed Cases', angle: 90, position: 'insideRight' }} />
                            <Tooltip content={<CustomChartTooltip />} />
                            <Legend verticalAlign="top" height={36} />

                            <Bar yAxisId="right" dataKey="confirmed" fill={THEME_COLORS.chart.series1} opacity={CHART_CONFIG.opacity.light} barSize={20} name="Confirmed Cases" />

                            <Area
                                yAxisId="left"
                                type="monotone"
                                dataKey="collapse_cfr"
                                stroke="none"
                                fill={THEME_COLORS.semantic.error}
                                fillOpacity={0.5}
                                connectNulls={false}
                                name="Collapse Risk Zone"
                            />

                            <Line yAxisId="left" type="monotone" dataKey="cfr_ma" stroke={THEME_COLORS.metrics.confirmed} strokeWidth={CHART_CONFIG.stroke.thick} name="CFR (7d MA)" dot={false} />

                            {data && (
                                <ReferenceLine yAxisId="left" y={data.baseline_cfr} stroke={THEME_COLORS.insights.baseline} strokeDasharray="3 3" label="Baseline" />
                            )}

                            <Scatter yAxisId="left" dataKey="collapse_cfr" fill={THEME_COLORS.semantic.error} shape="circle" name="Collapse Signal" />

                        </ComposedChart>
                    </ResponsiveContainer>
                )}
            </div>
        </InsightContainer>
    );
}


