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
    ReferenceLine
} from 'recharts';
import { useAdvancedInsights } from '../hooks/useAdvancedInsights';
import { THEME_COLORS } from '@/config/theme';
import { Slider } from "@/components/ui/slider";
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
        topN: number;
        setTopN: (v: number) => void;
    };
}

export default function InfectionPenetrationFeature({ isVisible, onNext, onPrev, state }: FeatureProps) {
    const { topN, setTopN } = state;
    const { useInfectionPenetration } = useAdvancedInsights();
    const { data, isLoading } = useInfectionPenetration(topN);

    if (!isVisible) return null;

    const configContent = (
        <div className="space-y-4">
            <div className="space-y-2">
                <div className="flex justify-between">
                    <Label htmlFor="top-n-slider-inf">Top N Countries: {topN}</Label>
                </div>
                <Slider
                    defaultValue={[topN]}
                    max={50}
                    min={5}
                    step={1}
                    onValueChange={(vals) => setTopN(vals[0])}
                />
                <p className="text-xs text-muted-foreground">Adjust the number of countries shown.</p>
            </div>
            <div className="text-sm text-muted-foreground">
                <p>Comparison of total confirmed cases vs population to estimate infection penetration rates relative to herd immunity thresholds.</p>
            </div>
        </div>
    );

    const pngUrl = API_ENDPOINTS.VISUALIZATION_WITH_PARAMS(API_ENDPOINTS.INFECTION_PENETRATION, {
        top_n: topN.toString(),
        format: 'chart'
    });

    return (
        <InsightContainer
            title="Infection Penetration"
            description="Percentage of population infected vs Herd Immunity Threshold (60%)."
            configContent={configContent}
            pngUrl={pngUrl}
            onNext={onNext}
            onPrev={onPrev}
        >
            {isLoading ? (
                <ChartSkeleton />
            ) : (
                <div className="h-full w-full min-h-[600px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            layout="vertical"
                            data={data?.data}
                            margin={{ top: 20, right: 30, left: 60, bottom: 5 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" domain={[0, 100]} label={{ value: 'Penetration Rate (%)', position: 'insideBottom', offset: -5 }} />
                            <YAxis dataKey="country" type="category" width={100} tick={{ fontSize: 12 }} />
                            <Tooltip content={<CustomChartTooltip />} />
                            <Legend verticalAlign="top" height={36} />
                            <Bar dataKey="penetration_rate" name="Penetration Rate (%)">
                                {data?.data?.map((entry, index) => (
                                    <Cell
                                        key={`cell-${index}`}
                                        fill={entry.penetration_rate > 60 ? THEME_COLORS.insights.penetrationHigh : THEME_COLORS.insights.penetrationLow}
                                    />
                                ))}
                            </Bar>
                            <ReferenceLine x={60} stroke={THEME_COLORS.semantic.error} label="Herd Immunity (60%)" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}
        </InsightContainer>
    );
}
