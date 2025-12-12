import { useMemo } from 'react';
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
} from 'recharts';
import { useAdvancedInsights } from '../hooks/useAdvancedInsights';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const QUADRANT_COLORS = {
    "Safe Havens": "#4ade80", // Green
    "Survivors": "#60a5fa",   // Blue
    "Overwhelmed": "#facc15", // Yellow
    "Collapse Zone": "#f87171" // Red
};

export default function ResilienceQuadrantChart() {
    const { resilienceQuadrant } = useAdvancedInsights();
    const { data, isLoading } = resilienceQuadrant();

    const series = useMemo(() => {
        if (!data?.data) return {};
        const groups: Record<string, any[]> = {
            "Safe Havens": [],
            "Survivors": [],
            "Overwhelmed": [],
            "Collapse Zone": []
        };

        data.data.forEach(item => {
            if (groups[item.quadrant]) {
                groups[item.quadrant].push(item);
            }
        });
        return groups;
    }, [data]);

    if (isLoading) return <div className="h-[500px] w-full animate-pulse bg-muted rounded-xl" />;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Resilience Quadrant</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-[500px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                            <CartesianGrid />
                            <XAxis
                                type="number"
                                dataKey="cases_per_million"
                                name="Cases/Million"
                                scale="log"
                                domain={['auto', 'auto']}
                                label={{ value: 'Cases per Million (Log)', position: 'insideBottom', offset: -10 }}
                            />
                            <YAxis
                                type="number"
                                dataKey="deaths_per_million"
                                name="Deaths/Million"
                                scale="log"
                                domain={['auto', 'auto']}
                                label={{ value: 'Deaths per Million (Log)', angle: -90, position: 'insideLeft' }}
                            />
                            <ZAxis type="number" dataKey="population_2024" range={[50, 400]} name="Population" />
                            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                            <Legend />

                            {/* Reference Lines - Median not provided, we just assume center or omitted if not calc-able */}

                            {Object.entries(series).map(([name, dataPoints]) => (
                                <Scatter key={name} name={name} data={dataPoints} fill={QUADRANT_COLORS[name as keyof typeof QUADRANT_COLORS]} />
                            ))}
                        </ScatterChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}
