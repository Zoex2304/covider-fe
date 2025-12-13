import { useState } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Cell,
} from 'recharts';
import type { TooltipProps } from 'recharts';
import { useAdvancedInsights } from '../hooks/useAdvancedInsights';
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import InsightContainer from './InsightContainer';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { ChartSkeleton } from './ChartSkeleton';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { TopNState } from '../types/feature-states.types';

// Tooltip component
const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="bg-popover border text-popover-foreground p-3 rounded shadow-md text-sm">
                <p className="font-bold mb-1">{label}</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <span className="text-muted-foreground">Speed Score:</span>
                    <span className="font-semibold text-right">{data.recovery_speed_score.toFixed(1)}</span>

                    <span className="text-muted-foreground">Avg Peak-to-Trough:</span>
                    <span className="text-right">{data.avg_peak_to_trough_days.toFixed(1)} days</span>

                    <span className="text-muted-foreground">Avg Recovery Rate:</span>
                    <span className="text-right">{data.avg_recovery_rate_pct.toFixed(2)}%</span>

                    <span className="text-muted-foreground">Waves Analyzed:</span>
                    <span className="text-right">{data.waves_analyzed}</span>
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

export default function RecoverySpeedRankingFeature({ isVisible, onNext, onPrev, state }: FeatureProps) {
    const { topN, setTopN } = state;
    const { useRecoverySpeedRanking } = useAdvancedInsights();
    const { data: response, isLoading } = useRecoverySpeedRanking(topN);
    const [viewMode, setViewMode] = useState<'fastest' | 'slowest'>('fastest');

    // Dynamic height calculation
    const chartHeight = Math.max(500, topN * 40);

    if (!isVisible) return null;

    const currentData = viewMode === 'fastest' ? response?.fastest_countries : response?.slowest_countries;

    const configContent = (
        <div className="space-y-4">
            <div className="space-y-2">
                <div className="flex justify-between">
                    <Label htmlFor="top-n-slider">Top N Countries: {topN}</Label>
                </div>
                <Slider
                    defaultValue={[topN]}
                    max={50}
                    min={5}
                    step={1}
                    onValueChange={(vals) => setTopN(vals[0])}
                />
                <p className="text-xs text-muted-foreground">Adjust the number of countries displayed.</p>
            </div>

            <Tabs defaultValue="fastest" value={viewMode} onValueChange={(v) => setViewMode(v as 'fastest' | 'slowest')} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="fastest">Fastest Recovery</TabsTrigger>
                    <TabsTrigger value="slowest">Slowest Recovery</TabsTrigger>
                </TabsList>
            </Tabs>

            {response && (
                <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 bg-muted rounded">
                        <span className="block font-semibold text-muted-foreground">Median Time</span>
                        <span className="text-lg font-bold">{response.statistics.global_median_time.toFixed(1)} days</span>
                    </div>
                    <div className="p-2 bg-muted rounded">
                        <span className="block font-semibold text-muted-foreground">Median Rate</span>
                        <span className="text-lg font-bold">{response.statistics.global_median_rate.toFixed(2)}% / day</span>
                    </div>
                </div>
            )}

            <div className="text-xs text-muted-foreground mt-4">
                <Accordion type="single" collapsible>
                    <AccordionItem value="methodology" className="border-b-0">
                        <AccordionTrigger className="py-2">Methodology</AccordionTrigger>
                        <AccordionContent>
                            <p className="mb-2">{response?.methodology.description}</p>
                            <ul className="space-y-1 list-disc pl-4">
                                {response?.methodology.metrics.map((m, i) => (
                                    <li key={i}>{m}</li>
                                ))}
                            </ul>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </div>
        </div>
    );

    const pngUrl = API_ENDPOINTS.VISUALIZATION_WITH_PARAMS(API_ENDPOINTS.RECOVERY_SPEED_RANKING, {
        top_n: topN.toString(),
        format: 'chart'
    });

    return (
        <InsightContainer
            title="Recovery Speed Ranking"
            description="Ranking countries by how quickly they suppress epidemic waves."
            configContent={configContent}
            pngUrl={pngUrl}
            onNext={onNext}
            onPrev={onPrev}
        >
            {isLoading ? (
                <ChartSkeleton />
            ) : (
                <div className="w-full overflow-y-auto" style={{ height: '650px' }}>
                    <div style={{ height: `${chartHeight}px`, width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                layout="vertical"
                                data={currentData}
                                margin={{ top: 20, right: 30, left: 100, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                <XAxis type="number" label={{ value: 'Avg Peak-to-Trough (Days)', position: 'insideBottom', offset: -5 }} />
                                <YAxis
                                    dataKey="country"
                                    type="category"
                                    width={90}
                                    tick={{ fontSize: 11 }}
                                    interval={0}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend verticalAlign="top" height={36} />
                                <Bar
                                    dataKey="avg_peak_to_trough_days"
                                    name={viewMode === 'fastest' ? "Fastest Recovery Time (Days)" : "Slowest Recovery Time (Days)"}
                                    radius={[0, 4, 4, 0]}
                                >
                                    {currentData?.map((_entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={viewMode === 'fastest' ? `hsl(${140 + (index * 5)}, 70%, 50%)` : `hsl(${10 + (index * 5)}, 80%, 60%)`}
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}
        </InsightContainer>
    );
}
