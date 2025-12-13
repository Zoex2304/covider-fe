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
import type { TopNState } from '../types/feature-states.types';

// Tooltip component
const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="bg-popover border text-popover-foreground p-3 rounded shadow-md text-sm">
                <p className="font-bold mb-1">{label}</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <span className="text-muted-foreground">Index:</span>
                    <span className="font-semibold text-right">{data.healthcare_index.toFixed(1)}</span>

                    <span className="text-muted-foreground">Tier:</span>
                    <span className="font-semibold text-right">{data.performance_tier}</span>

                    <span className="text-muted-foreground">Avg CFR:</span>
                    <span className="text-right">{data.avg_cfr.toFixed(2)}%</span>

                    <span className="text-muted-foreground">Recovery:</span>
                    <span className="text-right">{data.recovery_rate_pct.toFixed(1)}%</span>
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

export default function HealthcareSystemPerformanceFeature({ isVisible, onNext, onPrev, state }: FeatureProps) {
    const { topN, setTopN } = state;
    const { useHealthcareSystemPerformance } = useAdvancedInsights();
    const { data: response, isLoading } = useHealthcareSystemPerformance(topN);

    // Dynamic height calculation
    const chartHeight = Math.max(500, topN * 40);

    if (!isVisible) return null;

    const configContent = (
        <div className="space-y-4">
            <div className="space-y-2">
                <div className="flex justify-between">
                    <Label htmlFor="top-n-slider">Top N Performers: {topN}</Label>
                </div>
                <Slider
                    defaultValue={[topN]}
                    max={50}
                    min={5}
                    step={1}
                    onValueChange={(vals) => setTopN(vals[0])}
                />
                <p className="text-xs text-muted-foreground">Adjust the number of top performing countries displayed.</p>
            </div>

            {response && (
                <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 bg-muted rounded">
                        <span className="block font-semibold text-muted-foreground">Median Index</span>
                        <span className="text-lg font-bold">{response.global_statistics.median_healthcare_index.toFixed(1)}</span>
                    </div>
                    <div className="p-2 bg-muted rounded">
                        <span className="block font-semibold text-muted-foreground">Avg CFR</span>
                        <span className="text-lg font-bold">{response.global_statistics.avg_cfr.toFixed(2)}%</span>
                    </div>
                </div>
            )}

            <div className="text-xs text-muted-foreground mt-4">
                <Accordion type="single" collapsible>
                    <AccordionItem value="methodology" className="border-b-0">
                        <AccordionTrigger className="py-2">Methodology & Weights</AccordionTrigger>
                        <AccordionContent>
                            <ul className="space-y-1 list-disc pl-4">
                                {response?.methodology.components.map((c, i) => (
                                    <li key={i}>
                                        <span className="font-semibold">{c.metric} ({c.weight})</span>: {c.rationale}
                                    </li>
                                ))}
                            </ul>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </div>
        </div>
    );

    const pngUrl = API_ENDPOINTS.VISUALIZATION_WITH_PARAMS(API_ENDPOINTS.HEALTHCARE_SYSTEM_PERFORMANCE, {
        top_n: topN.toString(),
        format: 'chart'
    });

    // Color usage helper
    const getBarColor = (index: number) => {
        // Gradient from Green to Blue/Teal for top performers
        // Just a simple logic for now, or use tiers
        return `hsl(${140 + (index * 5)}, 70%, 50%)`;
    };

    return (
        <InsightContainer
            title="Healthcare System Performance"
            description="Composite index ranking healthcare resilience and quality."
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
                                data={response?.top_performers}
                                margin={{ top: 20, right: 30, left: 100, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                <XAxis type="number" domain={[0, 100]} />
                                <YAxis
                                    dataKey="country"
                                    type="category"
                                    width={90}
                                    tick={{ fontSize: 11 }}
                                    interval={0}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend verticalAlign="top" height={36} />
                                <Bar dataKey="healthcare_index" name="Healthcare Index" radius={[0, 4, 4, 0]}>
                                    {response?.top_performers.map((_entry, index) => (
                                        <Cell key={`cell-${index}`} fill={getBarColor(index)} />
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
