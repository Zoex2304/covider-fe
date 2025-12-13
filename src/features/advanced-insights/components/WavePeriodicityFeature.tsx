import {
    ComposedChart,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Scatter,
    ReferenceLine,
    ReferenceArea,
    Line,
    LabelList,
    Cell,
} from 'recharts';
import { useAdvancedInsights } from '../hooks/useAdvancedInsights';
import { CountrySelector } from './CountrySelector';
import { Label } from "@/components/ui/label";
import InsightContainer from './InsightContainer';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { CustomChartTooltip } from './CustomChartTooltip';
import { ChartSkeleton } from './ChartSkeleton';
import type { SingleCountryState } from '../types/feature-states.types';
import type { CountryStats } from '../types';
import { THEME_COLORS } from '@/config/theme';
import { CHART_CONFIG } from '@/config/chart.config';

interface FeatureProps {
    isVisible: boolean;
    onNext: () => void;
    onPrev: () => void;
    state: SingleCountryState;
}

export default function WavePeriodicityFeature({ isVisible, onNext, onPrev, state }: FeatureProps) {
    const { country, setCountry } = state;
    const { useWavePeriodicity, useAvailableCountries } = useAdvancedInsights();
    const { data: response, isLoading } = useWavePeriodicity(country);
    const { data: countriesData } = useAvailableCountries();

    const countryList = countriesData?.countries
        ? (typeof countriesData.countries[0] === 'string'
            ? countriesData.countries as string[]
            : (countriesData.countries as CountryStats[]).map(c => c.name))
        : ['Indonesia', 'Japan', 'South Korea', 'USA', 'UK'];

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
                <p>Analyzes the cyclical nature of waves, calculating inter-wave gaps and peak intensities.</p>
                {response && (
                    <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                        <div className="p-2 bg-muted rounded">
                            <span className="block font-semibold">Detected Waves</span>
                            {response.waves_detected}
                        </div>
                        <div className="p-2 bg-muted rounded">
                            <span className="block font-semibold">Avg Gap</span>
                            {response.average_inter_wave_gap_days?.toFixed(1) ?? '-'} days
                        </div>
                    </div>
                )}
            </div>
        </div>
    );

    const pngUrl = API_ENDPOINTS.VISUALIZATION_WITH_PARAMS(API_ENDPOINTS.WAVE_PERIODICITY, {
        country,
        format: 'chart'
    });

    const dailyData = (response?.daily_data || []).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const waveInfo = response?.waves_info || [];

    // Helper to generate reference areas for waves
    const waveRegions = waveInfo.map((wave) => {

        const wavePoints = dailyData.filter(d => d.wave_number === wave.wave_number);
        if (wavePoints.length === 0) return null;
        return {
            x1: wavePoints[0].date,
            x2: wavePoints[wavePoints.length - 1].date,
            label: `W${wave.wave_number}`
        };
    }).filter(Boolean);

    return (
        <InsightContainer
            title="Wave Periodicity Analysis"
            description="Cycle duration, peak intensity, and inter-wave gap analysis."
            configContent={configContent}
            pngUrl={pngUrl}
            onNext={onNext}
            onPrev={onPrev}
        >
            <div className="flex flex-col h-full w-full space-y-4 overflow-y-auto pr-2 pb-2">
                {isLoading ? (
                    <ChartSkeleton />
                ) : (
                    <>
                        {/* Chart 1: Main Line Chart with Waves */}
                        <div className="flex-none w-full relative border rounded-lg p-2">
                            <h4 className="font-semibold text-sm mb-2 text-center text-muted-foreground">Wave Detection Timeline</h4>
                            <ResponsiveContainer width="100%" height={350}>
                                <ComposedChart data={dailyData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" opacity={CHART_CONFIG.opacity.light} />
                                    <XAxis
                                        dataKey="date"
                                        type="category"
                                        allowDuplicatedCategory={false}
                                        tickFormatter={(value) => new Date(value).toLocaleDateString()}
                                        angle={-45}
                                        textAnchor="end"
                                        height={80}
                                        tick={{ fontSize: CHART_CONFIG.font.small }}
                                        minTickGap={30}
                                    />
                                    <YAxis dataKey="value" label={{ value: 'Daily Cases', angle: -90, position: 'insideLeft' }} />
                                    <Tooltip content={<CustomChartTooltip />} />
                                    <Legend verticalAlign="top" height={36} />

                                    {/* Shaded Areas for Waves - Cycling Colors */}
                                    {waveRegions.map((region, idx) => {
                                        const colors = [THEME_COLORS.insights.warning, THEME_COLORS.semantic.warning, THEME_COLORS.insights.bubble];
                                        const color = colors[idx % colors.length];
                                        return region && (
                                            <ReferenceArea
                                                key={idx}
                                                x1={region.x1}
                                                x2={region.x2}
                                                fill={color}
                                                fillOpacity={0.4}
                                                ifOverflow="extendDomain"
                                                label={{ value: region.label, position: 'insideTop', fill: THEME_COLORS.semantic.neutral, fontSize: CHART_CONFIG.font.normal, fontWeight: 'bold' }}
                                            />
                                        );
                                    })}

                                    {/* Main Line: 7-day MA */}
                                    <Line
                                        data={(() => {
                                            return dailyData.map((curr, i, arr) => {
                                                const start = Math.max(0, i - 6);
                                                const subset = arr.slice(start, i + 1);
                                                const avg = subset.reduce((a, b) => a + b.value, 0) / subset.length;
                                                return { ...curr, ma7: avg };
                                            });
                                        })()}
                                        type="monotone"
                                        dataKey="ma7"
                                        name="Cases (7-day MA)"
                                        stroke={THEME_COLORS.semantic.neutral}
                                        strokeWidth={2.5}
                                        dot={false}
                                    />

                                    {/* Peak Markers (Triangle) */}
                                    <Scatter
                                        data={waveInfo.map(w => ({
                                            date: w.peak_date,
                                            value: w.peak_value,
                                            label: `Peak: ${w.peak_value.toLocaleString()}`,
                                            wave: w.wave_number
                                        }))}
                                        name="Peaks"
                                        dataKey="value"
                                        fill={THEME_COLORS.metrics.active}
                                        shape="triangle"
                                        legendType="triangle"
                                    >
                                        <LabelList
                                            dataKey="label"
                                            position="top"
                                            style={{
                                                fill: 'hsl(var(--foreground))', // Dynamic theme color
                                                fontSize: CHART_CONFIG.font.small,
                                                fontWeight: 'bold',
                                            }}
                                            offset={10}
                                        />
                                    </Scatter>

                                    {/* Trough Markers (Inverted Triangle) */}
                                    <Scatter
                                        data={waveInfo.filter(w => w.trough_date).map(w => ({
                                            date: w.trough_date!,
                                            value: w.trough_value!,
                                            label: "Trough"
                                        }))}
                                        name="Troughs"
                                        dataKey="value"
                                        fill={THEME_COLORS.metrics.recovered}
                                        shape="triangle"
                                        legendType="triangle"
                                    >
                                        {waveInfo.filter(w => w.trough_date).map((_entry, index) => (
                                            <Cell key={`trough-${index}`} className="transform rotate-180 origin-center" />
                                        ))}
                                    </Scatter>
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Sub Charts: Vertical Stack */}
                        <div className="flex flex-col gap-4">
                            {/* Chart 2: Duration Bars */}
                            <div className="flex-none relative border rounded-lg p-2">
                                <h4 className="font-semibold text-sm mb-2 text-center text-muted-foreground">Wave Duration</h4>
                                <ResponsiveContainer width="100%" height={200}>
                                    <BarChart data={waveInfo} margin={{ top: 20, right: 20, left: 10, bottom: 20 }}>
                                        <CartesianGrid strokeDasharray="3 3" opacity={CHART_CONFIG.opacity.light} />
                                        <XAxis dataKey="wave_number" label={{ value: 'Wave #', position: 'insideBottom', offset: -10 }} />
                                        <YAxis label={{ value: 'Days', angle: -90, position: 'insideLeft' }} />
                                        <Tooltip content={<CustomChartTooltip />} />
                                        <Bar dataKey="duration_days" name="Duration (Days)" fill={THEME_COLORS.metrics.confirmed} radius={[4, 4, 0, 0]}>
                                            <LabelList
                                                dataKey="duration_days"
                                                position="top"
                                                formatter={(val: number) => `${val}d`}
                                                style={{ fill: 'hsl(var(--foreground))', fontSize: CHART_CONFIG.font.normal, fontWeight: 'bold' }}
                                            />
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Chart 3: Gap Bars */}
                            <div className="flex-none relative border rounded-lg p-2">
                                <h4 className="font-semibold text-sm mb-2 text-center text-muted-foreground">Inter-Wave Gaps</h4>
                                <ResponsiveContainer width="100%" height={200}>
                                    <BarChart data={waveInfo} margin={{ top: 20, right: 20, left: 10, bottom: 20 }}>
                                        <CartesianGrid strokeDasharray="3 3" opacity={CHART_CONFIG.opacity.light} />
                                        <XAxis dataKey="wave_number" label={{ value: 'Wave #', position: 'insideBottom', offset: -10 }} />
                                        <YAxis label={{ value: 'Days', angle: -90, position: 'insideLeft' }} />
                                        <Tooltip content={<CustomChartTooltip />} />
                                        <ReferenceLine y={response?.average_inter_wave_gap_days || 0} stroke={THEME_COLORS.semantic.error} strokeWidth={CHART_CONFIG.stroke.normal} strokeDasharray="5 5" label={{ value: `Avg: ${response?.average_inter_wave_gap_days?.toFixed(0)}d`, position: 'right', fill: THEME_COLORS.semantic.error, fontSize: CHART_CONFIG.font.small }} />
                                        <Bar dataKey="inter_wave_gap" name="Gap (Days)" fill={THEME_COLORS.metrics.active} radius={[4, 4, 0, 0]}>
                                            <LabelList
                                                dataKey="inter_wave_gap"
                                                position="top"
                                                formatter={(val: number | null) => val ? `${val}d` : ''}
                                                style={{ fill: 'hsl(var(--foreground))', fontSize: CHART_CONFIG.font.normal, fontWeight: 'bold' }}
                                            />
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </InsightContainer>
    );
}


