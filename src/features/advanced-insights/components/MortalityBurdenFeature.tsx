import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Cell
} from 'recharts';
import type { TooltipProps } from 'recharts';
import { useAdvancedInsights } from '../hooks/useAdvancedInsights';
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import InsightContainer from './InsightContainer';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { ChartSkeleton } from './ChartSkeleton';

// Tooltip component (Reused)
const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="bg-popover border text-popover-foreground p-2 rounded shadow-md">
                <p className="font-bold">{label}</p>
                <p>Mortality per 100k: {data.mortality_per_100k.toFixed(2)}</p>
                <p>Total Deaths: {data.total_deaths.toLocaleString()}</p>
                <p>Population (2024): {data.population_2024.toLocaleString()}</p>
            </div>
        );
    }
    return null;
};

interface FeatureProps {
    isVisible: boolean;
    onNext: () => void;
    onPrev: () => void;
    state: {
        topN: number;
        setTopN: (v: number) => void;
    };
}

export default function MortalityBurdenFeature({ isVisible, onNext, onPrev, state }: FeatureProps) {
    const { topN, setTopN } = state;
    const { useMortalityBurden2025 } = useAdvancedInsights();
    const { data, isLoading } = useMortalityBurden2025(topN);

    // Dynamic height calculation: Base 700px or 50px per item
    const chartHeight = Math.max(700, topN * 50);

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
                    min={5}
                    step={1}
                    onValueChange={(vals) => setTopN(vals[0])}
                />
                <p className="text-xs text-muted-foreground">Adjust the number of countries shown in the ranking.</p>
            </div>
            <div className="text-sm text-muted-foreground">
                <p>Shows the burden of mortality normalized by population (per 100k) to identify critical regions.</p>
            </div>
        </div>
    );

    const pngUrl = API_ENDPOINTS.VISUALIZATION_WITH_PARAMS(API_ENDPOINTS.MORTALITY_BURDEN_2025, {
        top_n: topN.toString(),
        format: 'chart'
    });

    return (
        <InsightContainer
            title="Mortality Burden 2025"
            description="Ranking of mortality impact normalized by total population."
            configContent={configContent}
            pngUrl={pngUrl}
            onNext={onNext}
            onPrev={onPrev}
        >
            {isLoading ? (
                <ChartSkeleton />
            ) : (
                <div className="w-full overflow-y-auto" style={{ height: '700px' }}> {/* Scrollable container */}
                    <div style={{ height: `${chartHeight}px`, width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                layout="vertical"
                                data={data?.data}
                                margin={{ top: 20, right: 30, left: 60, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis type="number" />
                                <YAxis dataKey="country" type="category" width={150} tick={{ fontSize: 12, width: 140 }} /> {/* Increased width for names */}
                                <Tooltip content={<CustomTooltip />} />
                                <Legend verticalAlign="top" height={36} />
                                <Bar dataKey="mortality_per_100k" name="Deaths per 100k">
                                    {data?.data?.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={`rgba(255, 0, 0, ${0.4 + (entry.mortality_per_100k / (data.data[0]?.mortality_per_100k || 1)) * 0.6})`}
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
