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
} from 'recharts';
import { useAdvancedInsights } from '../hooks/useAdvancedInsights';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#0088fe', '#ff0000', '#00ff00'];

export default function NormalizedWavesChart() {
    const { normalizedWaves } = useAdvancedInsights();
    // Hardcoded selection
    const { data, isLoading } = normalizedWaves('USA,India,Brazil,France,Russia');

    const chartData = useMemo(() => {
        if (!data?.data) return [];

        const countryNames = Object.keys(data.data);
        if (countryNames.length === 0) return [];

        const dateMap = new Map<string, any>();

        countryNames.forEach(country => {
            data.data[country].forEach(point => {
                if (!dateMap.has(point.observationdate)) {
                    dateMap.set(point.observationdate, { observationdate: point.observationdate });
                }
                dateMap.get(point.observationdate)[country] = point.daily_new_per_million_ma;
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
                <CardTitle>Normalized Waves (Cases per 1M)</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="observationdate" />
                            <YAxis label={{ value: 'Daily Cases per 1M', angle: -90, position: 'insideLeft' }} />
                            <Tooltip />
                            <Legend />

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
