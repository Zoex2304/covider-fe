import { useMemo, useState } from 'react';
import {
    ScatterChart,
    Scatter,
    XAxis,
    YAxis,
    ZAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    ReferenceLine,
    LabelList
} from 'recharts';
import { Input } from "@/components/ui/input";
import { Search } from 'lucide-react';
import { useAdvancedInsights } from '../hooks/useAdvancedInsights';
import InsightContainer from './InsightContainer';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { ChartSkeleton } from './ChartSkeleton';

const CONTINENT_COLORS: Record<string, string> = {
    "Asia": "#f97316",     // Orange
    "Europe": "#3b82f6",   // Blue
    "Africa": "#22c55e",   // Green
    "North America": "#ef4444", // Red
    "South America": "#ec4899", // Pink
    "Oceania": "#a855f7",  // Purple
    "Others": "#94a3b8"     // Grey
};

interface FeatureProps {
    isVisible: boolean;
    onNext: () => void;
    onPrev: () => void;
    state: {};
}

export default function PopulationImpactAnalysisFeature({ isVisible, onNext, onPrev }: FeatureProps) {
    const { populationImpactAnalysis } = useAdvancedInsights();
    const { data: apiResponse, isLoading } = populationImpactAnalysis();
    const [searchQuery, setSearchQuery] = useState('');

    const highlightedData = useMemo(() => {
        if (!searchQuery || !apiResponse?.data) return [];
        return apiResponse.data.filter(d =>
            d.country.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery, apiResponse]);

    const groupedData = useMemo(() => {
        if (!apiResponse?.data) return {};

        const groups: Record<string, any[]> = {};

        apiResponse.data.forEach(item => {
            // Safety: Log Scale X-Axis requires positive Population
            if (!item.population_raw || item.population_raw <= 0) return;

            const continent = item.continent || 'Others';
            if (!groups[continent]) groups[continent] = [];
            groups[continent].push(item);
        });

        return groups;
    }, [apiResponse]);

    if (!isVisible) return null;

    const meta = apiResponse?.meta;
    const visualizationMeta = apiResponse?.visualization_meta;
    const statistics = apiResponse?.statistics;
    const refLine = visualizationMeta?.reference_lines?.[0]; // Assuming only one for now

    const configContent = (
        <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
                <p>{meta?.description || "Scatter plot analysis of population size vs mortality burden."}</p>
            </div>

            <div className="space-y-2">
                <p className="text-xs font-medium">Search Country</p>
                <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="e.g. Indonesia"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-8"
                    />
                </div>
                {searchQuery && highlightedData.length === 0 && (
                    <p className="text-xs text-red-500">No country found matching "{searchQuery}"</p>
                )}
            </div>

            {statistics && (
                <div className="bg-muted/50 p-3 rounded-md text-xs space-y-2">
                    <p className="font-semibold">Statistics:</p>
                    <p>Correlation: {statistics.correlation_coefficient} ({statistics.correlation_strength})</p>
                    <p>{statistics.interpretation}</p>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                        <p>Avg Deaths/1M: {statistics.statistics_summary.average_deaths_per_1m.toFixed(1)}</p>
                        <p>Median Deaths/1M: {statistics.statistics_summary.median_deaths_per_1m.toFixed(1)}</p>
                    </div>
                </div>
            )}
        </div>
    );

    const pngUrl = API_ENDPOINTS.VISUALIZATION_WITH_PARAMS(API_ENDPOINTS.POPULATION_IMPACT_ANALYSIS, {
        format: 'chart'
    });

    return (
        <InsightContainer
            title={meta?.title || "Population Impact Analysis"}
            description={meta?.methodology || "Analyzing the relationship between population scale and pandemic burden."}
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
                        <ScatterChart margin={{ top: 20, right: 30, bottom: 40, left: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />

                            <XAxis
                                type="number"
                                dataKey="population_raw"
                                name="Population"
                                scale="log"
                                domain={['auto', 'auto']}
                                label={{ value: visualizationMeta?.x_axis?.label || 'Total Population (Log Scale)', position: 'insideBottom', offset: -10 }}
                                tickFormatter={(tick) => {
                                    if (tick >= 1000000000) return `${(tick / 1000000000).toFixed(1)}B`;
                                    if (tick >= 1000000) return `${(tick / 1000000).toFixed(0)}M`;
                                    return `${(tick / 1000).toFixed(0)}k`;
                                }}
                            />

                            <YAxis
                                type="number"
                                dataKey="deaths_per_1m"
                                name="Deaths per 1M"
                                label={{ value: visualizationMeta?.y_axis?.label || 'Deaths per 1M', angle: -90, position: 'insideLeft' }}
                                domain={['auto', 'auto']}
                            />

                            <ZAxis
                                type="number"
                                dataKey="total_cases"
                                range={[50, 600]}
                                name="Total Cases"
                            />

                            <Tooltip
                                cursor={{ strokeDasharray: '3 3' }}
                                content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                        const d = payload[0].payload;
                                        return (
                                            <div className="bg-popover text-popover-foreground border rounded-lg shadow-lg p-3 text-sm">
                                                <p className="font-bold mb-1">{d.country}</p>
                                                <div className="space-y-1 text-muted-foreground">
                                                    <p>Continent: {d.continent}</p>
                                                    <p>Pop: {(d.population_raw / 1000000).toFixed(2)} M</p>
                                                    <p className="text-foreground font-semibold">Deaths/1M: {d.deaths_per_1m.toFixed(1)}</p>
                                                    <p>Total Cases: {d.total_cases.toLocaleString()}</p>
                                                    <p>Survival Rate: {d.survival_rate}%</p>
                                                </div>
                                            </div>
                                        );
                                    }
                                    return null;
                                }}
                            />

                            <Legend />

                            {refLine && (
                                <ReferenceLine
                                    y={refLine.y}
                                    label={refLine.label}
                                    stroke={refLine.stroke || "red"}
                                    strokeDasharray={refLine.stroke_dasharray}
                                />
                            )}

                            {Object.entries(groupedData).map(([continent, dataPoints]) => (
                                <Scatter
                                    key={continent}
                                    name={continent}
                                    data={dataPoints}
                                    fill={CONTINENT_COLORS[continent] || CONTINENT_COLORS['Others']}
                                    fillOpacity={0.6}
                                />
                            ))}

                            {/* Highlighted Data Scatter Layer */}
                            {highlightedData.length > 0 && (
                                <Scatter
                                    name="Highlight"
                                    data={highlightedData}
                                    fill="#ff0000"
                                    stroke="#fff"
                                    strokeWidth={2}
                                    shape="circle" // Use a distinct shape or just larger circle via zAxis?
                                    zIndex={100}
                                >
                                    <LabelList
                                        dataKey="country"
                                        position="top"
                                        style={{ fill: 'red', fontWeight: 'bold', fontSize: 12, textShadow: '0px 0px 4px white' }}
                                    />
                                    {/* We can also force a cell to make it pulse or distinct */}
                                </Scatter>
                            )}
                        </ScatterChart>
                    </ResponsiveContainer>
                )}
            </div>
        </InsightContainer>
    );
}
