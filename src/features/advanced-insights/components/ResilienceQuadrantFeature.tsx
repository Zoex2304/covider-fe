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
import { useAdvancedInsights } from '../hooks/useAdvancedInsights';
import InsightContainer from './InsightContainer';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { ChartSkeleton } from './ChartSkeleton';
import type { EmptyState } from '../types/feature-states.types';
import type { ResilienceQuadrantResponse } from '../types';
import { THEME_COLORS } from "@/config/theme";
import { CHART_CONFIG } from '@/config/chart.config';

type ResilienceDataPoint = ResilienceQuadrantResponse['data'][0];

const QUADRANT_COLORS = {
    "Safe Havens": THEME_COLORS.insights.safeHaven,
    "Survivors": THEME_COLORS.insights.survivors,
    "Overwhelmed": THEME_COLORS.insights.overwhelmed,
    "Collapse Zone": THEME_COLORS.insights.collapseZone
};

interface CustomSmartLabelProps {
    x?: number;
    y?: number;
    payload?: {
        country: string;
        population_2024: number;
        quadrant: string;
    };
}

// --- Custom Smart Label Component ---
const CustomSmartLabel = (props: CustomSmartLabelProps) => {
    const { x = 0, y = 0, payload } = props;

    // Filter: Only show label for major countries or outliers (Pop > 50M)
    // Safety check first
    if (!payload) return null;
    const isMajorCountry = payload.population_2024 > 50000000;

    // We can also allow some specific important smaller countries if needed, but for now stick to simple filter
    if (!isMajorCountry) return null;

    // Offset Logic based on Quadrant to avoid collision with center cluster
    let dx = 0;
    let dy = 0;
    let textAnchor = "start";

    if (payload.quadrant === "Safe Havens") {
        dx = -10; dy = 10; textAnchor = "end"; // Shift Bottom-Left
    } else if (payload.quadrant === "Collapse Zone") {
        dx = 10; dy = -10; textAnchor = "start"; // Shift Top-Right
    } else if (payload.quadrant === "Survivors") {
        dx = 10; dy = 10; textAnchor = "start"; // Shift Bottom-Right
    } else { // Overwhelmed
        dx = -10; dy = -10; textAnchor = "end"; // Shift Top-Left
    }

    return (
        <g transform={`translate(${x},${y})`} style={{ pointerEvents: 'none' }}>
            {/* Guide line (optional) */}
            <line x1={0} y1={0} x2={dx} y2={dy} stroke="#666" strokeWidth={CHART_CONFIG.stroke.thin} opacity={0.5} />
            {/* Text Label */}
            <text
                x={dx}
                y={dy}
                dy={4} // vertical centering correction
                textAnchor={textAnchor as "start" | "middle" | "end"}
                fill="#333"
                fontSize={10}
                fontWeight="bold"
                className="select-none"
            >
                {payload.country}
            </text>
        </g>
    );
};

interface FeatureProps {
    isVisible: boolean;
    onNext: () => void;
    onPrev: () => void;
    state: EmptyState;
}

export default function ResilienceQuadrantFeature({ isVisible, onNext, onPrev }: FeatureProps) {
    const { useResilienceQuadrant } = useAdvancedInsights();
    const { data, isLoading } = useResilienceQuadrant();
    const [searchQuery, setSearchQuery] = useState('');

    const highlightedData = useMemo(() => {
        if (!searchQuery || !data?.data) return [];
        return data.data.filter(d =>
            d.country.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery, data]);

    const { series, medianCases, medianDeaths } = useMemo(() => {
        if (!data?.data) return { series: {}, medianCases: 0, medianDeaths: 0 };

        const groups: Record<string, ResilienceDataPoint[]> = {
            "Safe Havens": [],
            "Survivors": [],
            "Overwhelmed": [],
            "Collapse Zone": []
        };

        const allCases: number[] = [];
        const allDeaths: number[] = [];

        data.data.forEach(item => {
            // Safety: Skip invalid or non-positive values for Log Scale
            if (!item.cases_per_million || item.cases_per_million <= 0) return;
            if (!item.deaths_per_million || item.deaths_per_million <= 0) return;

            if (groups[item.quadrant]) {
                groups[item.quadrant].push(item);
            }
            allCases.push(item.cases_per_million);
            allDeaths.push(item.deaths_per_million);
        });

        // Calculate medians for reference lines
        const getMedian = (arr: number[]) => {
            if (arr.length === 0) return 0;
            const sorted = [...arr].sort((a, b) => a - b);
            const mid = Math.floor(sorted.length / 2);
            return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
        };

        return {
            series: groups,
            medianCases: getMedian(allCases),
            medianDeaths: getMedian(allDeaths)
        };
    }, [data]);

    if (!isVisible) return null;

    const configContent = (
        <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
                <p>This chart is non-configurable (Global Analysis).</p>
            </div>
            <div className="text-sm text-muted-foreground">
                <p>A four-quadrant matrix classifying countries based on infection and mortality rates, identifying safe havens vs collapse zones.</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                    <li><span className="text-green-500 font-bold">Safe Havens</span>: Low Cases, Low Deaths</li>
                    <li><span className="text-blue-500 font-bold">Survivors</span>: High Cases, Low Deaths</li>
                    <li><span className="text-yellow-500 font-bold">Overwhelmed</span>: Low Cases, High Deaths</li>
                    <li><span className="text-red-500 font-bold">Collapse Zone</span>: High Cases, High Deaths</li>
                </ul>
            </div>
        </div>
    );

    const pngUrl = API_ENDPOINTS.VISUALIZATION_WITH_PARAMS(API_ENDPOINTS.RESILIENCE_QUADRANT, {
        format: 'chart'
    });

    const searchConfig = {
        query: searchQuery,
        onQueryChange: setSearchQuery,
        placeholder: "Search Country"
    };

    return (
        <InsightContainer
            title="Resilience Quadrant"
            description="Global matrix identifying pandemic response effectiveness (Log Scale)."
            configContent={configContent}
            pngUrl={pngUrl}
            onNext={onNext}
            onPrev={onPrev}
            searchConfig={searchConfig}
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
                                dataKey="cases_per_million"
                                name="Cases/Million"
                                scale="log" // Log Scale
                                domain={['auto', 'auto']}
                                label={{ value: 'Cases per Million (Log)', position: 'insideBottom', offset: -20 }}
                                tickFormatter={(tick) => tick >= 1000 ? `${tick / 1000}k` : tick}
                            />

                            <YAxis
                                type="number"
                                dataKey="deaths_per_million"
                                name="Deaths/Million"
                                scale="log" // Log Scale
                                domain={['auto', 'auto']}
                                label={{ value: 'Deaths per Million (Log)', angle: -90, position: 'insideLeft' }}
                            />

                            {/* ZAxis for Bubble Size */}
                            <ZAxis type="number" dataKey="population_2024" range={[60, 1000]} name="Population" />

                            <Tooltip
                                cursor={{ strokeDasharray: '3 3' }}
                                content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                        const d = payload[0].payload;
                                        return (
                                            <div className="bg-popover text-popover-foreground border rounded-lg shadow-lg p-3 text-sm">
                                                <p className="font-bold mb-1">{d.country}</p>
                                                <div className="space-y-1 text-muted-foreground">
                                                    <p>Pop: {(d.population_2024 / 1000000).toFixed(1)} M</p>
                                                    <p>Cases: {d.cases_per_million.toLocaleString()}/M</p>
                                                    <p>Deaths: {d.deaths_per_million.toLocaleString()}/M</p>
                                                    <p>Quadrant: <span style={{ color: QUADRANT_COLORS[d.quadrant as keyof typeof QUADRANT_COLORS] }}>{d.quadrant}</span></p>
                                                </div>
                                            </div>
                                        );
                                    }
                                    return null;
                                }}
                            />

                            <Legend verticalAlign="top" height={36} />

                            {/* Median Reference Lines */}
                            {medianCases > 0 && <ReferenceLine x={medianCases} stroke="#888" strokeDasharray="5 5" label="Median Cases" />}
                            {medianDeaths > 0 && <ReferenceLine y={medianDeaths} stroke="#888" strokeDasharray="5 5" label="Median Deaths" />}

                            {Object.entries(series).map(([name, dataPoints]) => (
                                <Scatter
                                    key={name}
                                    name={name}
                                    data={dataPoints}
                                    fill={QUADRANT_COLORS[name as keyof typeof QUADRANT_COLORS]}
                                    fillOpacity={0.6}
                                    stroke="#fff"
                                >
                                    <LabelList dataKey="country" content={<CustomSmartLabel />} />
                                </Scatter>
                            ))}
                            {/* Highlighted Data Scatter Layer */}
                            {highlightedData.length > 0 && (
                                <Scatter
                                    name="Highlighted"
                                    data={highlightedData}
                                    fill={THEME_COLORS.semantic.error}
                                    stroke="#000"
                                    strokeWidth={CHART_CONFIG.stroke.normal}
                                    shape="star"
                                    legendType="none" // Don't show in legend as a separate series
                                >
                                    {/* Always show label for highlighted items */}
                                    <LabelList
                                        dataKey="country"
                                        position="top"
                                        style={{ fill: THEME_COLORS.semantic.error, fontWeight: 'bold' }}
                                    />
                                </Scatter>
                            )}
                        </ScatterChart>
                    </ResponsiveContainer>
                )}
            </div>
        </InsightContainer>
    );
}


