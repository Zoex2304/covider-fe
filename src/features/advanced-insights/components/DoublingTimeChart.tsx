import { useMemo } from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    ReferenceLine,
} from 'recharts';
import { useAdvancedInsights } from '../hooks/useAdvancedInsights';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#0088fe'];

export default function DoublingTimeChart() {
    const { doublingTimeEvolution } = useAdvancedInsights();
    // Hardcoded for now, or could be dynamic
    const { data, isLoading } = doublingTimeEvolution('Indonesia,Malaysia,Singapore,Thailand,Vietnam');

    // We need to transform the data structure:
    // from { [country]: [{ observationdate, doubling_time_ma }, ...] }
    // to [{ observationdate, Indonesia: val, Malaysia: val }, ...]
    const chartData = useMemo(() => {
        if (!data?.data) return [];

        const countryNames = Object.keys(data.data);
        if (countryNames.length === 0) return [];

        // Assuming all countries have same dates, pick the first one to map dates
        // In reality, we might need to merge by date.
        // Let's create a map of date -> object
        const dateMap = new Map<string, any>();

        countryNames.forEach(country => {
            data.data[country].forEach(point => {
                if (!dateMap.has(point.observationdate)) {
                    dateMap.set(point.observationdate, { observationdate: point.observationdate });
                }
                dateMap.get(point.observationdate)[country] = point.doubling_time_ma;
            });
        });

        return Array.from(dateMap.values()).sort((a, b) =>
            new Date(a.observationdate).getTime() - new Date(b.observationdate).getTime()
        );
    }, [data]);

    if (isLoading) return <div className="h-[400px] w-full animate-pulse bg-muted rounded-xl" />;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Doubling Time Evolution</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="observationdate" />
                            <YAxis domain={[0, 100]} label={{ value: 'Days', angle: -90, position: 'insideLeft' }} />
                            <Tooltip />
                            <Legend />

                            <ReferenceLine y={7} stroke="red" label="Critical (<7d)" />
                            <ReferenceLine y={14} stroke="orange" label="Fast (14d)" />
                            <ReferenceLine y={30} stroke="green" label="Controlled (>30d)" />

                            {data?.data && Object.keys(data.data).map((country, index) => (
                                <Line
                                    key={country}
                                    type="monotone"
                                    dataKey={country}
                                    stroke={COLORS[index % COLORS.length]}
                                    dot={false}
                                    strokeWidth={2}
                                />
                            ))}
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}
