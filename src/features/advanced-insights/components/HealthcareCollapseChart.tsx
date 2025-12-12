import { useMemo, useState } from 'react';
import {
    ComposedChart,
    Line,
    Area,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    ReferenceLine,
    Scatter,
} from 'recharts';
import { useAdvancedInsights } from '../hooks/useAdvancedInsights';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function HealthcareCollapseChart() {
    const [country, setCountry] = useState('Indonesia');
    const { healthcareCollapse } = useAdvancedInsights();
    const { data, isLoading } = healthcareCollapse(country);

    const chartData = useMemo(() => {
        if (!data?.data) return [];
        return data.data.map(item => ({
            ...item,
            // Create a specific key for the collapse area. 
            // We use split regions or similar logic if needed, but here's a simple approach:
            // If we want a background highlight, we can use a huge value for the area or match the CFR.
            // The doc says "Render <Area /> berwarna merah transparan".
            // Let's use the CFR value for the area, so it fills under the curve only when collapsing? 
            // Or maybe it means a background zone. 
            // "Layer 1 (Area - Zona Bahaya): Gunakan is_collapse. Jika true, render <Area />"
            // I'll assume it highlights the CFR curve itself in red.
            collapse_cfr: item.is_collapse ? item.cfr_ma : null,
            collapse_y_val: item.is_collapse ? data.max_cfr * 1.1 : 0 // Attempt for background shading
        }));
    }, [data]);

    if (isLoading) return <div className="h-[400px] w-full animate-pulse bg-muted rounded-xl" />;

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle>Healthcare Collapse Detection</CardTitle>
                    <Select value={country} onValueChange={setCountry}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Select country" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Indonesia">Indonesia</SelectItem>
                            <SelectItem value="Malaysia">Malaysia</SelectItem>
                            <SelectItem value="Singapore">Singapore</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>
            <CardContent>
                <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis yAxisId="left" label={{ value: 'CFR (%)', angle: -90, position: 'insideLeft' }} />
                            <YAxis yAxisId="right" orientation="right" label={{ value: 'Confirmed Cases', angle: 90, position: 'insideRight' }} />
                            <Tooltip />
                            <Legend />

                            {/* Layer 3: Bar (Background) - Confirmed Cases */}
                            <Bar yAxisId="right" dataKey="confirmed" fill="#8884d8" opacity={0.3} barSize={20} name="Confirmed Cases" />

                            {/* Layer 1: Area - Zona Bahaya (Collapse) */}
                            {/* To make it look like a "Zone", we could use a separate area that goes to max height, or just fill under the line.
                  The doc says "is_collapse === true -> Render Area". I will act as if highlighting the curve. 
               */}
                            <Area
                                yAxisId="left"
                                type="monotone"
                                dataKey="collapse_cfr"
                                stroke="none"
                                fill="#ff0000"
                                fillOpacity={0.5}
                                connectNulls={false} // Don't connect gaps
                                name="Collapse Zone"
                            />

                            {/* Layer 2: Line - Tren (CFR MA) */}
                            <Line yAxisId="left" type="monotone" dataKey="cfr_ma" stroke="#0000ff" strokeWidth={3} name="CFR (7d MA)" dot={false} />

                            {/* Baseline Reference */}
                            {data && (
                                <ReferenceLine yAxisId="left" y={data.baseline_cfr} stroke="green" strokeDasharray="3 3" label="Baseline" />
                            )}

                            {/* Layer 4: Scatter - Alert */}
                            <Scatter yAxisId="left" dataKey="collapse_cfr" fill="red" shape="circle" name="Collapse Alert" />

                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}
