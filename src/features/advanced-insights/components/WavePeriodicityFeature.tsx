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
    const waveRegions = waveInfo.map((wave, _index) => {
        // Find start and end date from daily_data matching this wave_number
        // Optimally, backend would send start/end, but we can compute or estimate.
        // Or simpler: Plot the colored line segments?
        // Let's use ReferenceArea for clarity if we can find boundaries.
        // Simple approximation: Filter daily_data by wave_number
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
                                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                                    <XAxis
                                        dataKey="date"
                                        type="category"
                                        allowDuplicatedCategory={false}
                                        tickFormatter={(value) => new Date(value).toLocaleDateString()}
                                        angle={-45}
                                        textAnchor="end"
                                        height={80}
                                        tick={{ fontSize: 10 }}
                                        minTickGap={30}
                                    />
                                    <YAxis dataKey="value" label={{ value: 'Daily Cases', angle: -90, position: 'insideLeft' }} />
                                    <Tooltip content={<CustomChartTooltip />} />
                                    <Legend verticalAlign="top" height={36} />

                                    {/* Shaded Areas for Waves - Cycling Colors */}
                                    {waveRegions.map((region, idx) => {
                                        const colors = ['#FFF9C4', '#FFCCBC', '#FFE0B2'];
                                        const color = colors[idx % colors.length];
                                        return region && (
                                            <ReferenceArea
                                                key={idx}
                                                x1={region.x1}
                                                x2={region.x2}
                                                fill={color}
                                                fillOpacity={0.4}
                                                ifOverflow="extendDomain"
                                                label={{ value: region.label, position: 'insideTop', fill: '#333', fontSize: 12, fontWeight: 'bold' }}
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
                                        stroke="#1F2937"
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
                                        fill="#F97316"
                                        shape="triangle"
                                        legendType="triangle"
                                    >
                                        <LabelList
                                            dataKey="label"
                                            position="top"
                                            style={{
                                                fill: 'hsl(var(--foreground))', // Dynamic theme color
                                                fontSize: 10,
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
                                        fill="#22C55E"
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
                                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                                        <XAxis dataKey="wave_number" label={{ value: 'Wave #', position: 'insideBottom', offset: -10 }} />
                                        <YAxis label={{ value: 'Days', angle: -90, position: 'insideLeft' }} />
                                        <Tooltip content={<CustomChartTooltip />} />
                                        <Bar dataKey="duration_days" name="Duration (Days)" fill="#60A5FA" radius={[4, 4, 0, 0]}>
                                            <LabelList
                                                dataKey="duration_days"
                                                position="top"
                                                formatter={(val: number) => `${val}d`}
                                                style={{ fill: 'hsl(var(--foreground))', fontSize: 12, fontWeight: 'bold' }}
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
                                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                                        <XAxis dataKey="wave_number" label={{ value: 'Wave #', position: 'insideBottom', offset: -10 }} />
                                        <YAxis label={{ value: 'Days', angle: -90, position: 'insideLeft' }} />
                                        <Tooltip content={<CustomChartTooltip />} />
                                        <ReferenceLine y={response?.average_inter_wave_gap_days || 0} stroke="#EF4444" strokeWidth={2} strokeDasharray="5 5" label={{ value: `Avg: ${response?.average_inter_wave_gap_days?.toFixed(0)}d`, position: 'right', fill: '#EF4444', fontSize: 11 }} />
                                        <Bar dataKey="inter_wave_gap" name="Gap (Days)" fill="#FB923C" radius={[4, 4, 0, 0]}>
                                            <LabelList
                                                dataKey="inter_wave_gap"
                                                position="top"
                                                formatter={(val: number | null) => val ? `${val}d` : ''}
                                                style={{ fill: 'hsl(var(--foreground))', fontSize: 12, fontWeight: 'bold' }}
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
