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
    LabelList
} from 'recharts';
import { useAdvancedInsights } from '../hooks/useAdvancedInsights';
import InsightContainer from './InsightContainer';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { ChartSkeleton } from './ChartSkeleton';
import type { EmptyState } from '../types/feature-states.types';
import type { CFRBubbleResponse } from '../types';

type BubbleDataPoint = CFRBubbleResponse['data'][0];

interface CustomCfrLabelProps {
    x?: number;
    y?: number;
    payload?: {
        country: string;
        cfr: number;
        total_deaths: number;
    };
}

// --- Custom Smart Label (Yellow Background for Outliers) ---
const CustomCfrLabel = (props: CustomCfrLabelProps) => {
    const { x = 0, y = 0, payload } = props;

    // Safety check
    if (!payload) return null;

    // Filter Logic:
    // Show labels for HIGH CFR (> 4.0%) OR extremely large deaths/outliers
    // This mimics the visual where "Mexico", "Sudan", "Yemen" etc are highlighted
    // Adjust thresholds as needed to match the visual density
    const isHighCfr = (payload.cfr || 0) > 4.0;
    const isMajorOutlier = (payload.total_deaths || 0) > 300000; // e.g. USA, Brazil, India

    if (!isHighCfr && !isMajorOutlier) return null;

    return (
        <g transform={`translate(${x},${y})`} style={{ pointerEvents: 'none' }}>
            {/* Background Rect for text readability (Yellow Highlight) */}
            <rect
                x={-5}
                y={-15}
                width={payload.country.length * 7 + 10}
                height={20}
                fill="#fde047" // yellow-300
                stroke="#000"
                strokeWidth={0.5}
                rx={2}
                opacity={0.9}
            />
            <text
                x={0}
                y={0}
                textAnchor="start"
                fill="#000"
                fontSize={10}
                fontWeight="bold"
                dy={-2}
            >
                {payload.country}
            </text>
        </g>
    );
};

const REGION_COLORS = {
    "Europe": "#3b82f6",   // Blue
    "Asia": "#f97316",     // Orange
    "Africa": "#22c55e",   // Green
    "Americas": "#ef4444", // Red
    "Oceania": "#a855f7",  // Purple
    "Other": "#94a3b8"     // Grey
};

interface FeatureProps {
    isVisible: boolean;
    onNext: () => void;
    onPrev: () => void;
    state: EmptyState;
}

export default function CfrPopulationBubbleFeature({ isVisible, onNext, onPrev }: FeatureProps) {
    const { cfrPopulationBubble } = useAdvancedInsights();
    const { data, isLoading } = cfrPopulationBubble();
    const [searchQuery, setSearchQuery] = useState('');

    const highlightedData = useMemo(() => {
        if (!searchQuery || !data?.data) return [];
        return data.data.filter(d =>
            d.country.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery, data]);

    const groupedData = useMemo(() => {
        if (!data?.data) return {};

        const groups: Record<string, BubbleDataPoint[]> = {
            "Americas": [],
            "Europe": [],
            "Asia": [],
            "Africa": [],
            "Oceania": [],
            "Other": []
        };

        data.data.forEach(item => {
            // Safety: Log Scale X-Axis requires positive Population
            if (!item.population_2024 || item.population_2024 <= 0) return;

            // Simple Region Mapping fallback if backend doesn't provide it strictly
            // Assuming the new endpoint might provide region. 
            // If not, we put everything in 'Other' or try to guess? 
            // The User Screenshot shows "Europe", "Asia", "Africa", "Americas".
            // Let's rely on item.region if available, else 'Other'.
            const region = item.region || 'Other';

            if (Object.prototype.hasOwnProperty.call(groups, region)) {
                groups[region].push(item);
            } else {
                // Determine region bucket dynamically if strictly needed, 
                // but usually API provides it. If API doesn't have region,
                // we might need to render single series or mock it.
                // Checking previous types: `region?: string;` was added.
                if (!groups['Other']) groups['Other'] = [];
                groups['Other'].push(item);
            }
        });

        // Remove empty groups for cleaner legend
        Object.keys(groups).forEach(key => {
            if (groups[key].length === 0) delete groups[key];
        });

        return groups;
    }, [data]);

    if (!isVisible) return null;

    const configContent = (
        <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
                <p>This chart is non-configurable directly (Full dataset analysis).</p>
            </div>
            <div className="text-sm text-muted-foreground">
                <p>Scatter plot correlating population size (Log Scale) with Case Fatality Rate (CFR), sized by Total Deaths.</p>
                <div className="mt-2 text-xs grid grid-cols-2 gap-2">
                    {Object.entries(REGION_COLORS).map(([region, color]) => (
                        <div key={region} className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: color }}></span>
                            <span>{region}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    const pngUrl = API_ENDPOINTS.VISUALIZATION_WITH_PARAMS(API_ENDPOINTS.CFR_POPULATION_BUBBLE, {
        format: 'chart'
    });

    const searchConfig = {
        query: searchQuery,
        onQueryChange: setSearchQuery,
        placeholder: "Search Country"
    };

    return (
        <InsightContainer
            title="Case Fatality Rate vs Population"
            description="Bubble size represents Total Deaths. Yellow labels indicate high CFR outliers."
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
                                dataKey="population_2024"
                                name="Population"
                                scale="log"
                                domain={['auto', 'auto']}
                                label={{ value: 'Population (Log Scale)', position: 'insideBottom', offset: -10 }}
                                tickFormatter={(tick) => {
                                    if (tick >= 1000000000) return `${(tick / 1000000000).toFixed(1)}B`;
                                    if (tick >= 1000000) return `${(tick / 1000000).toFixed(0)}M`;
                                    if (tick >= 1000) return `${(tick / 1000).toFixed(0)}k`;
                                    return tick;
                                }}
                            />

                            <YAxis
                                type="number"
                                dataKey="cfr"
                                name="CFR (%)"
                                label={{ value: 'Case Fatality Rate (%)', angle: -90, position: 'insideLeft' }}
                                domain={[0, 'auto']}
                            />

                            {/* ZAxis for Bubble Size: Total Deaths */}
                            <ZAxis type="number" dataKey="total_deaths" range={[30, 800]} name="Total Deaths" />

                            <Tooltip
                                cursor={{ strokeDasharray: '3 3' }}
                                content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                        const d = payload[0].payload as BubbleDataPoint;
                                        return (
                                            <div className="bg-popover text-popover-foreground border rounded-lg shadow-lg p-3 text-sm">
                                                <p className="font-bold mb-1">{d.country}</p>
                                                <div className="space-y-1 text-muted-foreground">
                                                    <p>Region: {d.region || 'N/A'}</p>
                                                    <p>Pop: {(d.population_2024 / 1000000).toFixed(1)} M</p>
                                                    <p className="text-foreground font-semibold">CFR: {d.cfr.toFixed(2)}%</p>
                                                    <p>Deaths: {d.total_deaths.toLocaleString()}</p>
                                                </div>
                                            </div>
                                        );
                                    }
                                    return null;
                                }}
                            />

                            <Legend verticalAlign="top" height={36} />

                            {Object.entries(groupedData).map(([region, dataPoints]) => (
                                <Scatter
                                    key={region}
                                    name={region}
                                    data={dataPoints}
                                    fill={REGION_COLORS[region as keyof typeof REGION_COLORS] || REGION_COLORS['Other']}
                                    fillOpacity={0.6}
                                    stroke="#888"
                                    strokeWidth={0.5}
                                >
                                    <LabelList dataKey="country" content={<CustomCfrLabel />} />
                                </Scatter>
                            ))}
                            {/* Highlighted Data Scatter Layer */}
                            {highlightedData.length > 0 && (
                                <Scatter
                                    name="Highlighted"
                                    data={highlightedData}
                                    fill="#ef4444"
                                    stroke="#000"
                                    strokeWidth={2}
                                    shape="star"
                                    legendType="none" // Don't show in legend as a separate series
                                >
                                    {/* Always show label for highlighted items */}
                                    <LabelList
                                        dataKey="country"
                                        position="top"
                                        style={{ fill: '#ef4444', fontWeight: 'bold' }}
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
