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
} from 'recharts';
import { useAdvancedInsights } from '../hooks/useAdvancedInsights';
import { CountrySelector } from './CountrySelector';
import { Label } from "@/components/ui/label";
import InsightContainer from './InsightContainer';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { CustomChartTooltip } from './CustomChartTooltip';
import { ChartSkeleton } from './ChartSkeleton';

interface FeatureProps {
    isVisible: boolean;
    onNext: () => void;
    onPrev: () => void;
    state: {
        country: string;
        setCountry: (v: string) => void;
    };
}

export default function WavePeriodicityFeature({ isVisible, onNext, onPrev, state }: FeatureProps) {
    const { country, setCountry } = state;
    const { wavePeriodicity, availableCountries } = useAdvancedInsights();
    const { data, isLoading } = wavePeriodicity(country);
    const { data: countriesData } = availableCountries();

    // Handle country list: string[] or CountryStats[]
    const countryList = countriesData?.countries
        ? (typeof countriesData.countries[0] === 'string'
            ? countriesData.countries as string[]
            : (countriesData.countries as any[]).map(c => c.name))
        : ['Indonesia', 'Japan', 'South Korea', 'USA', 'UK']; // Fallback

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
            </div>
        </div>
    );

    const pngUrl = API_ENDPOINTS.VISUALIZATION_WITH_PARAMS(API_ENDPOINTS.WAVE_PERIODICITY, {
        country,
        format: 'chart'
    });

    return (
        <InsightContainer
            title="Wave Periodicity Analysis"
            description="Cycle duration, peak intensity, and inter-wave gap analysis."
            configContent={configContent}
            pngUrl={pngUrl}
            onNext={onNext}
            onPrev={onPrev}
        >
            <div className="flex flex-col h-full w-full space-y-6 overflow-hidden">
                {isLoading ? (
                    <ChartSkeleton />
                ) : (
                    <>
                        {/* Chart 1: Timeline Chart (Peaks) */}
                        <div className="flex-1 min-h-0 w-full relative">
                            <div className="absolute inset-0 flex flex-col">
                                <h4 className="font-semibold text-sm mb-2 text-center text-muted-foreground flex-shrink-0">Peak Timeline</h4>
                                <div className="flex-1 min-h-0">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <ComposedChart data={data?.data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis
                                                dataKey="peak_date"
                                                tickFormatter={(value) => new Date(value).toLocaleDateString()}
                                                angle={-45}
                                                textAnchor="end"
                                                height={80}
                                                tick={{ fontSize: 12 }}
                                            />
                                            <YAxis label={{ value: 'Peak Cases', angle: -90, position: 'insideLeft' }} />
                                            <Tooltip content={<CustomChartTooltip />} />
                                            <Legend verticalAlign="top" height={36} />
                                            <Scatter name="Wave Peak" dataKey="peak_value" fill="#8884d8" />
                                        </ComposedChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>

                        {/* Chart 2: Duration Bar (Inter-wave Gap) */}
                        <div className="flex-1 min-h-0 w-full relative">
                            <div className="absolute inset-0 flex flex-col">
                                <h4 className="font-semibold text-sm mb-2 text-center text-muted-foreground flex-shrink-0">Inter-Wave Gap Duration</h4>
                                <div className="flex-1 min-h-0">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={data?.data} margin={{ top: 30, right: 30, left: 20, bottom: 20 }}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="wave_number" label={{ value: 'Wave Number', position: 'insideBottom', offset: -5 }} />
                                            <YAxis label={{ value: 'Gap (Days)', angle: -90, position: 'insideLeft' }} />
                                            <Tooltip content={<CustomChartTooltip />} />
                                            <Legend verticalAlign="top" height={36} />
                                            <Bar dataKey="inter_wave_gap" name="Gap Days" fill="#82ca9d" />
                                            {data?.average_inter_wave_gap_days && (
                                                <ReferenceLine y={data.average_inter_wave_gap_days} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Avg Gap', position: 'top', fill: '#ef4444' }} />
                                            )}
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </InsightContainer>
    );
}
