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
import { useAdvancedInsights } from '../hooks/useAdvancedInsights';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const CustomTooltip = ({ active, payload, label }: any) => {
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

export default function MortalityBurdenChart() {
    const { mortalityBurden2025 } = useAdvancedInsights();
    const { data, isLoading } = mortalityBurden2025(25);

    if (isLoading) return <div className="h-[600px] w-full animate-pulse bg-muted rounded-xl" />;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Mortality Burden 2025</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-[600px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            layout="vertical"
                            data={data?.data}
                            margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" />
                            <YAxis dataKey="country" type="category" width={100} tick={{ fontSize: 12 }} />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend />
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
            </CardContent>
        </Card>
    );
}
