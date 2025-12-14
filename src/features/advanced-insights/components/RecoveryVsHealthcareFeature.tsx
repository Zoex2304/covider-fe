import { useState, useMemo } from 'react';
import {
    ScatterChart,
    Scatter,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    ReferenceLine,
    Cell,
    LabelList,
} from 'recharts';
import type { TooltipProps } from 'recharts';
import { useAdvancedInsights } from '../hooks/useAdvancedInsights';
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import InsightContainer from './InsightContainer';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { ChartSkeleton } from './ChartSkeleton';
import type { TopNState } from '../types/feature-states.types';
import { THEME_COLORS } from "@/config/theme";

type ScatterDataPoint = {
    country: string;
    healthcare_index: number;
    recovery_speed_score: number;
    avg_peak_to_trough_days: number;
    recovery_rate_pct: number;
    avg_cfr: number;
};
// Tooltip component
const CustomTooltip = ({ active, payload }: TooltipProps<number, string>) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload as ScatterDataPoint;
        return (
            <div className="bg-popover border text-popover-foreground p-3 rounded shadow-md text-sm min-w-[200px]">
                <p className="font-bold mb-2 border-b pb-1">{data.country}</p>
                <div className="space-y-1">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground mr-2">Healthcare Idx:</span>
                        <span className="font-semibold">{data.healthcare_index}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground mr-2">Recovery Speed:</span>
                        <span className="font-semibold">{data.recovery_speed_score.toFixed(1)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground mr-2">Avg Days:</span>
                        <span className="font-semibold">{data.avg_peak_to_trough_days.toFixed(1)}d</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground mr-2">Recovery Rate:</span>
                        <span className="font-semibold">{data.recovery_rate_pct.toFixed(2)}%</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground mr-2">Avg CFR:</span>
                        <span className="font-semibold">{data.avg_cfr.toFixed(2)}%</span>
                    </div>
                </div>
            </div>
        );
    }
    return null;
};

interface FeatureProps {
    isVisible: boolean;
    onNext: () => void;
    onPrev: () => void;
    state: TopNState;
}

export default function RecoveryVsHealthcareFeature({ isVisible, onNext, onPrev, state }: FeatureProps) {
    const { topN, setTopN } = state;
    const { useRecoveryVsHealthcare } = useAdvancedInsights();
    const { data: response, isLoading } = useRecoveryVsHealthcare(topN);

    // Combine all countries for the scatter plot
    const allCountries = useMemo(() => {
        return response ? [
            ...response.elite_performers.countries.map(c => ({ ...c, type: 'Elite', color: THEME_COLORS.insights.baseline })),
            ...response.fast_but_weak_healthcare.countries.map(c => ({ ...c, type: 'Fast/Weak', color: THEME_COLORS.semantic.warning })),
            ...response.slow_but_strong_healthcare.countries.map(c => ({ ...c, type: 'Slow/Strong', color: THEME_COLORS.metrics.confirmed })),
            ...response.needs_improvement.countries.map(c => ({ ...c, type: 'Needs Improvement', color: THEME_COLORS.semantic.error }))
        ] : [];
    }, [response]);

    const [searchQuery, setSearchQuery] = useState('');

    const highlightedData = useMemo(() => {
        if (!searchQuery || allCountries.length === 0) return [];
        return allCountries.filter(d =>
            d.country.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery, allCountries]);

    if (!isVisible) return null;

    const configContent = (
        <div className="space-y-4">
            <div className="space-y-2">
                <div className="flex justify-between">
                    <Label htmlFor="top-n-slider">Top N Countries: {topN}</Label>
                </div>
                <Slider
                    defaultValue={[topN]}
                    max={50}
                    min={10}
                    step={5}
                    onValueChange={(vals) => setTopN(vals[0])}
                />
                <p className="text-xs text-muted-foreground">Adjust sample size for quadrant analysis.</p>
            </div>

            {response && (
                <div className="space-y-2 mt-4 text-xs">
                    <p className="font-semibold text-foreground">Quadrant Guide</p>
                    <div className="grid grid-cols-2 gap-2">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-green-600"></div>
                            <span>Elite: Fast & Strong</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                            <span>Fast but Weak Healthcare</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                            <span>Slow but Strong Healthcare</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-red-500"></div>
                            <span>Needs Improvement</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );

    const pngUrl = API_ENDPOINTS.VISUALIZATION_WITH_PARAMS(API_ENDPOINTS.RECOVERY_VS_HEALTHCARE, {
        top_n: topN.toString(),
        format: 'chart'
    });

    const searchConfig = {
        query: searchQuery,
        onQueryChange: setSearchQuery,
        placeholder: "Search Country"
    };

    return (
        <InsightContainer
            title="Recovery vs. Healthcare Matrix"
            description="Correlation between healthcare quality and epidemic recovery speed."
            configContent={configContent}
            pngUrl={pngUrl}
            onNext={onNext}
            onPrev={onPrev}
            searchConfig={searchConfig}
        >
            {isLoading ? (
                <ChartSkeleton />
            ) : (
                <div className="w-full h-[600px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <ScatterChart
                            margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
                        >
                            <CartesianGrid />
                            <XAxis
                                type="number"
                                dataKey="recovery_speed_score"
                                name="Recovery Speed Score"
                                label={{ value: 'Recovery Speed Score (Lower is Faster)', position: 'insideBottom', offset: -10 }}
                                reversed // Lower score is better/faster
                            />
                            <YAxis
                                type="number"
                                dataKey="healthcare_index"
                                name="Healthcare Index"
                                label={{ value: 'Healthcare Index', angle: -90, position: 'insideLeft' }}
                                domain={[0, 100]}
                            />
                            <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
                            <Legend verticalAlign="top" height={36} />

                            {/* Median Lines */}
                            {response && (
                                <>
                                    <ReferenceLine
                                        x={response.thresholds.recovery_speed_median}
                                        stroke="red"
                                        strokeDasharray="3 3"
                                        label={{ value: "Median Speed", position: 'insideTopLeft', fill: 'red', fontSize: 10 }}
                                    />
                                    <ReferenceLine
                                        y={response.thresholds.healthcare_index_median}
                                        stroke="red"
                                        strokeDasharray="3 3"
                                        label={{ value: "Median Healthcare", position: 'insideBottomRight', fill: 'red', fontSize: 10 }}
                                    />
                                </>
                            )}

                            <Scatter name="Countries" data={allCountries} fill={THEME_COLORS.chart.series1}>
                                {allCountries.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Scatter>
                            {/* Highlighted Data Scatter Layer */}
                            {highlightedData.length > 0 && (
                                <Scatter
                                    name="Highlighted"
                                    data={highlightedData}
                                    fill={THEME_COLORS.semantic.error}
                                    stroke="#000"
                                    strokeWidth={2}
                                    shape="star"
                                    legendType="none"
                                >
                                    <LabelList
                                        dataKey="country"
                                        position="top"
                                        style={{ fill: THEME_COLORS.semantic.error, fontWeight: 'bold' }}
                                    />
                                </Scatter>
                            )}
                        </ScatterChart>
                    </ResponsiveContainer>
                </div>
            )
            }
        </InsightContainer >
    );
}
