import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowUp, ArrowDown, Loader2, MapPin, Users, Globe, Trophy, AlertTriangle, Scale } from 'lucide-react';
import { CountrySelector } from './CountrySelector';
import { useAdvancedInsights } from '../hooks/useAdvancedInsights';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiClient } from '@/services/api/client';
import type { SimilarCountry, AdvancedInsightsCountriesListResponse } from '../types';
import CountryDetailModal from '@/features/countries/components/CountryDetailModal';

interface SimilarPopulationCountriesModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function SimilarPopulationCountriesModal({ open, onOpenChange }: SimilarPopulationCountriesModalProps) {
    // 1. Comparison Parameters State
    const [selectedCountry, setSelectedCountry] = useState<string>("Indonesia");
    const [tolerance, setTolerance] = useState<number>(20);
    const [baseYear, setBaseYear] = useState<string>("2024");
    const [metric, setMetric] = useState<string>("cases_per_million");
    const [sortOrder, setSortOrder] = useState<string>("desc");
    const [topN, setTopN] = useState<number>(10);
    const [activeTab, setActiveTab] = useState("table");

    // State for nested detail modal
    const [selectedDetailCountry, setSelectedDetailCountry] = useState<string | null>(null);

    // 2. Data Fetching
    const { useSimilarPopulationCountries, useAdvancedInsightsCountriesList } = useAdvancedInsights();

    // Fetch countries list for the selector
    const { data: countriesList } = useAdvancedInsightsCountriesList();
    const availableCountries = countriesList?.countries.map((c: AdvancedInsightsCountriesListResponse['countries'][0]) => c.name) || [];

    // Fetch similar population data
    const queryParams = {
        country: selectedCountry,
        tolerance_pct: tolerance,
        population_base_year: parseInt(baseYear),
        primary_metric: metric,
        sort_order: sortOrder,
        top_n: topN,
    };

    const { data, isLoading, isError } = useSimilarPopulationCountries(queryParams);

    // 4. Blob Image Fetching
    const [chartBlobUrl, setChartBlobUrl] = useState<string | null>(null);
    const [isChartLoading, setIsChartLoading] = useState(false);

    useEffect(() => {
        let active = true;

        // Helper to build chart URL
        const getChartEndpoint = () => {
            const params: Record<string, string> = {
                country: selectedCountry,
                tolerance_pct: tolerance.toString(),
                population_base_year: baseYear,
                primary_metric: metric,
                sort_order: sortOrder,
                top_n: topN.toString(),
                format: 'chart'
            };
            return API_ENDPOINTS.VISUALIZATION_WITH_PARAMS(API_ENDPOINTS.SIMILAR_POPULATION_COUNTRIES, params);
        };

        if (activeTab === 'chart' && open && selectedCountry) {
            const fetchImage = async () => {
                setIsChartLoading(true);
                setChartBlobUrl(null);
                try {
                    const endpoint = getChartEndpoint();
                    const response = await apiClient.get(endpoint, { responseType: 'blob' });

                    if (active) {
                        const url = URL.createObjectURL(response.data);
                        setChartBlobUrl(url);
                    }
                } catch (error) {
                    console.error("Failed to load chart image", error);
                } finally {
                    if (active) setIsChartLoading(false);
                }
            };
            fetchImage();
        }

        return () => {
            active = false;
        };
    }, [activeTab, selectedCountry, tolerance, baseYear, metric, sortOrder, topN, open]);

    // Cleanup blob URL on unmount or change
    useEffect(() => {
        return () => {
            if (chartBlobUrl) URL.revokeObjectURL(chartBlobUrl);
        };
    }, [chartBlobUrl]);

    // Helper to handle row click
    const handleRowClick = (countryName: string) => {
        setSelectedDetailCountry(countryName);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-6xl h-[90vh] flex flex-col p-0 gap-0 bg-background/95 backdrop-blur-xl border-border/40 shadow-2xl">
                {/* Header Section */}
                <div className="p-6 pb-4 border-b border-border/50 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 backdrop-blur-sm">
                    <DialogHeader>
                        <DialogTitle className="text-2xl flex items-center gap-2">
                            Similar Population Countries Analysis
                            {selectedCountry && <Badge variant="secondary">{selectedCountry}</Badge>}
                        </DialogTitle>
                        <DialogDescription>
                            Compare pandemic metrics across countries with similar population sizes.
                        </DialogDescription>
                    </DialogHeader>

                    {/* Controls Bar */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-6">
                        <div className="col-span-3">
                            <Label className="text-xs mb-1.5 block text-muted-foreground">Target Country</Label>
                            <CountrySelector
                                value={selectedCountry}
                                onChange={setSelectedCountry}
                                countries={availableCountries}
                            />
                        </div>

                        <div className="col-span-3">
                            <Label className="text-xs mb-1.5 block text-muted-foreground">
                                Population Tolerance (+/- {tolerance}%)
                            </Label>
                            <div className="flex items-center gap-4">
                                <Slider
                                    value={[tolerance]}
                                    onValueChange={(val) => setTolerance(val[0])}
                                    min={1}
                                    max={100}
                                    step={1}
                                    className="flex-1"
                                />
                                <span className="text-sm w-8 text-right font-medium">{tolerance}%</span>
                            </div>
                        </div>

                        <div className="col-span-2">
                            <Label className="text-xs mb-1.5 block text-muted-foreground">Base Year</Label>
                            <Select value={baseYear} onValueChange={setBaseYear}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="2024">2024</SelectItem>
                                    <SelectItem value="2021">2021</SelectItem>
                                    <SelectItem value="2020">2020</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="col-span-2">
                            <Label className="text-xs mb-1.5 block text-muted-foreground">Primary Metric</Label>
                            <Select value={metric} onValueChange={setMetric}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="cases_per_million">Cases / Million</SelectItem>
                                    <SelectItem value="deaths_per_million">Deaths / Million</SelectItem>
                                    <SelectItem value="cfr">CFR (%)</SelectItem>
                                    <SelectItem value="recovery_rate">Recovery Rate (%)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="col-span-2 flex gap-2">
                            <div className="flex-1">
                                <Label className="text-xs mb-1.5 block text-muted-foreground">Top N</Label>
                                <Input
                                    type="number"
                                    value={topN}
                                    onChange={(e) => setTopN(parseInt(e.target.value) || 10)}
                                    min={1}
                                    max={100}
                                />
                            </div>
                            <div>
                                <Label className="text-xs mb-1.5 block text-muted-foreground">Sort</Label>
                                <div className="flex gap-1">
                                    <Button
                                        variant={sortOrder === 'desc' ? 'default' : 'outline'}
                                        size="icon"
                                        onClick={() => setSortOrder('desc')}
                                    >
                                        <ArrowDown className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant={sortOrder === 'asc' ? 'default' : 'outline'}
                                        size="icon"
                                        onClick={() => setSortOrder('asc')}
                                    >
                                        <ArrowUp className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-hidden bg-gradient-to-b from-muted/5 to-muted/10">
                    <ScrollArea className="h-full">
                        <div className="p-6">
                            {isLoading ? (
                                <div className="h-64 flex items-center justify-center">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                </div>
                            ) : isError || !data ? (
                                <div className="h-64 flex items-center justify-center text-muted-foreground">
                                    Unable to load analysis data.
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {/* Target Country Details Card */}
                                    <div className="rounded-xl border border-primary/30 bg-gradient-to-br from-card/40 via-card/30 to-card/40 backdrop-blur-lg text-card-foreground shadow-lg shadow-primary/10 p-4 transition-all hover:shadow-xl hover:shadow-primary/20 hover:border-primary/50">
                                        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                                            <div className="flex-shrink-0">
                                                <img
                                                    src={data.target_country.flag_url}
                                                    alt={data.target_country.name}
                                                    className="w-24 h-16 object-cover rounded shadow-sm"
                                                />
                                            </div>
                                            <div className="flex-grow space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="text-xl font-bold">{data.target_country.name}</h3>
                                                    <Badge variant="outline">{data.target_country.alpha3}</Badge>
                                                </div>
                                                <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                                                    <div className="flex items-center gap-1">
                                                        <Globe className="w-3.5 h-3.5" />
                                                        {data.target_country.region}
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <MapPin className="w-3.5 h-3.5" />
                                                        {data.target_country.subregion}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4 text-sm md:border-l md:pl-4">
                                                <div>
                                                    <div className="text-muted-foreground text-xs">Population (2024)</div>
                                                    <div className="font-semibold flex items-center gap-1">
                                                        <Users className="w-3.5 h-3.5 text-muted-foreground" />
                                                        {data.target_country.population_2024.toLocaleString()}
                                                    </div>
                                                </div>
                                                <div>
                                                    <div className="text-muted-foreground text-xs">Population ({data.target_country.population_base_year})</div>
                                                    <div className="font-semibold">
                                                        {data.target_country.population_used_for_matching.toLocaleString()}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Summary Cards */}
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                        <div className="relative p-4 rounded-xl border border-blue-200/50 bg-gradient-to-br from-blue-50/80 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/10 backdrop-blur-md shadow-sm transition-all hover:scale-105 hover:shadow-md">
                                            <div className="absolute right-3 top-3 p-2 bg-blue-500/10 rounded-full">
                                                <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                            </div>
                                            <div className="text-sm text-muted-foreground font-medium">Total Matches</div>
                                            <div className="text-2xl font-bold text-blue-700 dark:text-blue-300 mt-1">{data.total_matches}</div>
                                            <div className="text-xs text-muted-foreground mt-1">
                                                Range: {(data.population_range.min / 1e6).toFixed(1)}M - {(data.population_range.max / 1e6).toFixed(1)}M
                                            </div>
                                        </div>
                                        <div className="relative p-4 rounded-xl border border-teal-200/50 bg-gradient-to-br from-teal-50/80 to-teal-100/50 dark:from-teal-950/30 dark:to-teal-900/10 backdrop-blur-md shadow-sm transition-all hover:scale-105 hover:shadow-md">
                                            <div className="absolute right-3 top-3 p-2 bg-teal-500/10 rounded-full">
                                                <Trophy className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                                            </div>
                                            <div className="text-sm text-muted-foreground font-medium">Best Performer</div>
                                            <div className="text-lg font-bold text-teal-700 dark:text-teal-300 truncate mt-1" title={data.comparison_insights.best_performer.country}>
                                                {data.comparison_insights.best_performer.country}
                                            </div>
                                            <div className="text-xs text-teal-600 dark:text-teal-400 font-medium">
                                                {data.comparison_insights.best_performer.value.toFixed(2)}
                                            </div>
                                        </div>
                                        <div className="relative p-4 rounded-xl border border-red-200/50 bg-gradient-to-br from-red-50/80 to-red-100/50 dark:from-red-950/30 dark:to-red-900/10 backdrop-blur-md shadow-sm transition-all hover:scale-105 hover:shadow-md">
                                            <div className="absolute right-3 top-3 p-2 bg-red-500/10 rounded-full">
                                                <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400" />
                                            </div>
                                            <div className="text-sm text-muted-foreground font-medium">Worst Performer</div>
                                            <div className="text-lg font-bold text-red-700 dark:text-red-300 truncate mt-1" title={data.comparison_insights.worst_performer.country}>
                                                {data.comparison_insights.worst_performer.country}
                                            </div>
                                            <div className="text-xs text-red-600 dark:text-red-400 font-medium">
                                                {data.comparison_insights.worst_performer.value.toFixed(2)}
                                            </div>
                                        </div>
                                        <div className="relative p-4 rounded-xl border border-violet-200/50 bg-gradient-to-br from-violet-50/80 to-violet-100/50 dark:from-violet-950/30 dark:to-violet-900/10 backdrop-blur-md shadow-sm transition-all hover:scale-105 hover:shadow-md">
                                            <div className="absolute right-3 top-3 p-2 bg-violet-500/10 rounded-full">
                                                <Scale className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                                            </div>
                                            <div className="text-sm text-muted-foreground font-medium">Average / Median</div>
                                            <div className="text-lg font-bold text-violet-700 dark:text-violet-300 mt-1">
                                                {data.comparison_insights.average.toFixed(2)}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                Median: {data.comparison_insights.median.toFixed(2)}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Tabs for Table vs Chart */}
                                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                                        <div className="flex items-center justify-between mb-4">
                                            <TabsList>
                                                <TabsTrigger value="table">Detailed Table</TabsTrigger>
                                                <TabsTrigger value="chart">Visualization</TabsTrigger>
                                            </TabsList>
                                        </div>

                                        <TabsContent value="table" className="mt-0">
                                            <div className="rounded-md border bg-card">
                                                <Table>
                                                    <TableHeader>
                                                        <TableRow>
                                                            <TableHead className="w-[50px]">Rank</TableHead>
                                                            <TableHead>Country</TableHead>
                                                            <TableHead className="text-right">Population</TableHead>
                                                            <TableHead className="text-right">Diff (%)</TableHead>
                                                            <TableHead className="text-right">{data.search_parameters.primary_metric_display}</TableHead>
                                                            <TableHead className="text-right">Confirmed</TableHead>
                                                            <TableHead className="text-right">Deaths</TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {data.similar_countries.map((item: SimilarCountry) => (
                                                            <TableRow
                                                                key={item.country}
                                                                className="cursor-pointer hover:bg-muted/50 transition-colors"
                                                                onClick={() => handleRowClick(item.country)}
                                                            >
                                                                <TableCell className="font-medium">{item.rank}</TableCell>
                                                                <TableCell>
                                                                    <div className="flex items-center gap-2">
                                                                        <img src={item.flag_url} alt={item.country} className="w-5 h-3 object-cover rounded-[1px]" />
                                                                        <span>{item.country}</span>
                                                                        {item.country === data.target_country.name && (
                                                                            <Badge variant="outline" className="text-[10px] ml-1">Target</Badge>
                                                                        )}
                                                                    </div>
                                                                </TableCell>
                                                                <TableCell className="text-right">
                                                                    {(item.population_2024 / 1e6).toFixed(1)}M
                                                                </TableCell>
                                                                <TableCell className="text-right">
                                                                    <span className={item.population_difference_pct > 0 ? "text-muted-foreground" : "text-muted-foreground"}>
                                                                        {item.population_difference_pct > 0 ? '+' : ''}{item.population_difference_pct.toFixed(1)}%
                                                                    </span>
                                                                </TableCell>
                                                                <TableCell className="text-right font-bold">
                                                                    {item.primary_metric_value.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                                                </TableCell>
                                                                <TableCell className="text-right text-muted-foreground">
                                                                    {item.pandemic_metrics.confirmed.toLocaleString()}
                                                                </TableCell>
                                                                <TableCell className="text-right text-muted-foreground">
                                                                    {item.pandemic_metrics.deaths.toLocaleString()}
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                        </TabsContent>

                                        <TabsContent value="chart" className="mt-0">
                                            <div className="rounded-md border bg-card p-4 flex items-center justify-center min-h-[400px]">
                                                {isChartLoading ? (
                                                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                                        <span>Genering Visualization...</span>
                                                    </div>
                                                ) : chartBlobUrl ? (
                                                    <img
                                                        src={chartBlobUrl}
                                                        alt="Similar Population Countries Chart"
                                                        className="max-w-full h-auto max-h-[500px] object-contain"
                                                    />
                                                ) : (
                                                    <span className="text-muted-foreground">No chart available</span>
                                                )}
                                            </div>
                                        </TabsContent>
                                    </Tabs>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                </div>
            </DialogContent>

            {/* Nested Country Detail Modal */}
            {selectedDetailCountry && (
                <CountryDetailModal
                    open={!!selectedDetailCountry}
                    onOpenChange={(isOpen) => !isOpen && setSelectedDetailCountry(null)}
                    country={selectedDetailCountry}
                />
            )}
        </Dialog>
    );
}
