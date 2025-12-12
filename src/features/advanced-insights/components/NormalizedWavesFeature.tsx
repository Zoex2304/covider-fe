import { useMemo } from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import { useAdvancedInsights } from '../hooks/useAdvancedInsights';
import { Label } from "@/components/ui/label";
import InsightContainer from './InsightContainer';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { MultiSelectCountry } from './MultiSelectCountry';
import { CustomChartTooltip } from './CustomChartTooltip';
import { ChartSkeleton } from './ChartSkeleton';

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#0088fe', '#ff0000', '#00ff00'];

interface FeatureProps {
    isVisible: boolean;
    onNext: () => void;
    onPrev: () => void;
    state: {
        countries: string;
        setCountries: (v: string) => void;
    };
}

export default function NormalizedWavesFeature({ isVisible, onNext, onPrev, state }: FeatureProps) {
    const { countries, setCountries } = state;
    const { normalizedWaves, availableCountries } = useAdvancedInsights();
    const { data, isLoading } = normalizedWaves(countries);
    const { data: countriesData } = availableCountries();

    // Parse comma-separated string to array for MultiSelect
    const selectedCountries = useMemo(() => {
        return countries ? countries.split(',').map(s => s.trim()).filter(Boolean) : [];
    }, [countries]);

    const handleCountriesChange = (newSelected: string[]) => {
        setCountries(newSelected.join(','));
    };

    // Extract list of all available countries strings
    const allCountries = useMemo(() => {
        if (!countriesData?.countries) return [];
        if (typeof countriesData.countries[0] === 'string') {
            return countriesData.countries as string[];
        }
        return (countriesData.countries as any[]).map(c => c.name);
    }, [countriesData]);

    const chartData = useMemo(() => {
        if (!data?.data) return [];

        const countryNames = Object.keys(data.data);
        if (countryNames.length === 0) return [];

        const dateMap = new Map<string, any>();

        countryNames.forEach(country => {
            data.data[country].forEach(point => {
                if (!dateMap.has(point.observationdate)) {
                    dateMap.set(point.observationdate, { observationdate: point.observationdate });
                }
                dateMap.get(point.observationdate)[country] = point.daily_new_per_million_ma;
            });
        });

        return Array.from(dateMap.values()).sort((a, b) =>
            new Date(a.observationdate).getTime() - new Date(b.observationdate).getTime()
        );
    }, [data]);

    if (!isVisible) return null;

    const configContent = (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="norm-countries-input">Comparison Countries</Label>

                <MultiSelectCountry
                    options={allCountries}
                    selected={selectedCountries}
                    onChange={handleCountriesChange}
                    placeholder="Select countries..."
                />

                <p className="text-xs text-muted-foreground">Type country names separated by commas.</p>
                <p className="text-xs text-muted-foreground">
                    Available: {countriesData?.total_countries || '...'} countries.
                </p>
            </div>
            <div className="text-sm text-muted-foreground">
                <p>Compares daily new cases normalized by population (per 1 Million) to allow fair comparison between large and small nations.</p>
            </div>
        </div>
    );

    const pngUrl = API_ENDPOINTS.VISUALIZATION_WITH_PARAMS(API_ENDPOINTS.NORMALIZED_WAVES, {
        countries,
        format: 'chart'
    });

    return (
        <InsightContainer
            title="Normalized Waves"
            description="Epidemic curve comparison adjusted for population size."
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
                        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                                dataKey="observationdate"
                                tickFormatter={(value) => new Date(value).toLocaleDateString()}
                                angle={-45}
                                textAnchor="end"
                                height={80}
                                tick={{ fontSize: 12 }}
                            />
                            <YAxis label={{ value: 'Daily Cases per 1M', angle: -90, position: 'insideLeft' }} />
                            <Tooltip content={<CustomChartTooltip />} />
                            <Legend verticalAlign="top" height={36} />

                            {data?.data && Object.keys(data.data).map((country, index) => (
                                <Line
                                    key={country}
                                    type="monotone"
                                    dataKey={country}
                                    stroke={COLORS[index % COLORS.length]}
                                    dot={false}
                                    strokeWidth={2}
                                />
                            ))}
                        </LineChart>
                    </ResponsiveContainer>
                )}
            </div>
        </InsightContainer>
    );
}
