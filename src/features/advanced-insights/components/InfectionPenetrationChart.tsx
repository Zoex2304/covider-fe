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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function InfectionPenetrationChart() {
    const { infectionPenetration } = useAdvancedInsights();
    const { data, isLoading } = infectionPenetration(30);

    if (isLoading) return <div className="h-[600px] w-full animate-pulse bg-muted rounded-xl" />;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Infection Penetration vs Herd Immunity</CardTitle>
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
                            <XAxis type="number" domain={[0, 100]} label="Penetration Rate (%)" />
                            <YAxis dataKey="country" type="category" width={100} tick={{ fontSize: 12 }} />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="penetration_rate" name="Penetration Rate (%)">
                                {data?.data?.map((entry, index) => (
                                    <Cell
                                        key={`cell-${index}`}
                                        fill={entry.penetration_rate > 60 ? 'darkgreen' : 'steelblue'}
                                    />
                                ))}
                            </Bar>
                            <ReferenceLine x={60} stroke="red" label="Herd Immunity (60%)" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}
