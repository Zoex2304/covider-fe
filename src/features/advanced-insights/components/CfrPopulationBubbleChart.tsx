import {
    ScatterChart,
    Scatter,
    XAxis,
    YAxis,
    ZAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';
import { useAdvancedInsights } from '../hooks/useAdvancedInsights';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function CfrPopulationBubbleChart() {
    const { cfrPopulationBubble } = useAdvancedInsights();
    const { data, isLoading } = cfrPopulationBubble();

    if (isLoading) return <div className="h-[500px] w-full animate-pulse bg-muted rounded-xl" />;

    return (
        <Card>
            <CardHeader>
                <CardTitle>CFR vs Population Bubble</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-[500px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                            <CartesianGrid />
                            <XAxis
                                type="number"
                                dataKey="population_2024"
                                name="Population"
                                scale="log"
                                domain={['auto', 'auto']}
                                label={{ value: 'Population (Log)', position: 'insideBottom', offset: -10 }}
                            />
                            <YAxis
                                type="number"
                                dataKey="cfr"
                                name="CFR (%)"
                                label={{ value: 'Case Fatality Rate (%)', angle: -90, position: 'insideLeft' }}
                            />
                            <ZAxis
                                type="number"
                                dataKey="total_deaths"
                                range={[50, 400]}
                                name="Total Deaths"
                                unit=" deaths"
                            />
                            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                            <Legend />

                            <Scatter name="Countries" data={data?.data} fill="#8884d8" />
                        </ScatterChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}
