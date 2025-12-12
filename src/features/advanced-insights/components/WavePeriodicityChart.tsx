import { useState } from 'react';
import {
    ComposedChart,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Scatter,
    ReferenceLine,
} from 'recharts';
import { useAdvancedInsights } from '../hooks/useAdvancedInsights';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function WavePeriodicityChart() {
    const [country, setCountry] = useState('Indonesia');
    const { wavePeriodicity } = useAdvancedInsights();
    const { data, isLoading } = wavePeriodicity(country);

    if (isLoading) return <div className="h-[400px] w-full animate-pulse bg-muted rounded-xl" />;

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>Wave Periodicity Analysis</CardTitle>
                        <CardDescription>Cycle duration and peak analysis</CardDescription>
                    </div>
                    <Select value={country} onValueChange={setCountry}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Select country" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Indonesia">Indonesia</SelectItem>
                            <SelectItem value="Japan">Japan</SelectItem>
                            <SelectItem value="South Korea">South Korea</SelectItem>
                            <SelectItem value="USA">USA</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Chart 1: Timeline Chart (Peaks) */}
                <div className="h-[300px] w-full">
                    <h4 className="font-semibold text-sm mb-2 text-center">Peak Timeline</h4>
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={data?.data}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="peak_date" tick={{ fontSize: 12 }} />
                            <YAxis label={{ value: 'Peak Cases', angle: -90, position: 'insideLeft' }} />
                            <Tooltip />
                            <Legend />
                            <Scatter name="Wave Peak" dataKey="peak_value" fill="#8884d8" />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>

                {/* Chart 2: Duration Bar (Inter-wave Gap) */}
                <div className="h-[300px] w-full">
                    <h4 className="font-semibold text-sm mb-2 text-center">Inter-Wave Gap Duration</h4>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data?.data}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="wave_number" label={{ value: 'Wave Number', position: 'insideBottom', offset: -5 }} />
                            <YAxis label={{ value: 'Gap (Days)', angle: -90, position: 'insideLeft' }} />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="inter_wave_gap" name="Gap Days" fill="#82ca9d" />
                            {data?.average_inter_wave_gap_days && (
                                <ReferenceLine y={data.average_inter_wave_gap_days} stroke="red" strokeDasharray="3 3" label="Avg Gap" />
                            )}
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}
