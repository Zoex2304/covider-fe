import { type ReactNode, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ChevronLeft, ChevronRight, Settings, Image as ImageIcon, RefreshCw, Loader2, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useImageGenerationStore } from '../stores/useImageGenerationStore';

interface InsightContainerProps {
    title: string;
    description?: string;
    children: ReactNode;
    configContent: ReactNode;
    pngUrl: string;
    onNext?: () => void;
    onPrev?: () => void;
    hasPrev?: boolean;
    hasNext?: boolean;
    searchConfig?: {
        query: string;
        onQueryChange: (query: string) => void;
        placeholder?: string;
    };
    headerActions?: ReactNode;
}

export default function InsightContainer({
    title,
    description,
    children,
    configContent,
    pngUrl,
    onNext,
    onPrev,
    hasPrev = true,
    hasNext = true,
    searchConfig,
    headerActions,
}: InsightContainerProps) {
    const { jobs, generateImage, markJobAccessed } = useImageGenerationStore();

    // Get job directly from jobs (pure access)
    const job = jobs[pngUrl] || { status: 'idle' as const, timestamp: 0, lastAccessedAt: 0 };

    // Auto-resume processing on mount if stuck in 'processing' (Simulate "Resume")
    useEffect(() => {
        if (job.status === 'processing') {
            // Ideally backend would handle this, but for now we re-trigger to ensure it completes
            generateImage(pngUrl, false, { type: 'chart', title, sourcePage: '/advanced-insights' });
        }
    }, [job.status, generateImage, pngUrl, title]);

    const [isConfigOpen, setIsConfigOpen] = useState(false);
    const [isPngPreviewOpen, setIsPngPreviewOpen] = useState(false);

    const [isGeneratingPng, setIsGeneratingPng] = useState(false); // Used for "Generate Now" inside Config

    const handleGenerateClick = () => {
        setIsGeneratingPng(true);
        setIsConfigOpen(true);
    };

    const handleViewProgressClick = () => {
        setIsPngPreviewOpen(true);
    };

    const handleViewReportClick = () => {
        markJobAccessed(pngUrl); // Track access for LRU
        setIsPngPreviewOpen(true);
    };

    const handleGenerateNow = () => {
        // Trigger generation
        generateImage(pngUrl, true, { type: 'chart', title, sourcePage: '/advanced-insights' });

        // Close config modal
        setIsConfigOpen(false);
        setIsGeneratingPng(false);

        // Optional: Open preview immediately? 
        // User requested: "PNG button on the outside will change to a yellow processing condition"
        // So we don't necessarily need to open the preview, but we can. 
        // Let's NOT open the preview automatically to let them see the button change, 
        // UNLESS it's the very first time? 
        // Actually, existing code: setIsPngPreviewOpen(true); 
        // Let's keep it closed to show off the "yellow button" as requested, or maybe open it?
        // User said: "hope is that when creating a PNG, the PNG button on the outside will change to a yellow processing condition"
        // If we open the modal, they won't see the button.
        // Let's CLOSE the config and NOT open the preview, letting them see the "Processing" button.
    };

    const handleForceRefresh = () => {
        generateImage(pngUrl, true, { type: 'chart', title, sourcePage: '/advanced-insights' });
    }

    const handleOpenSettings = () => {
        setIsGeneratingPng(false);
        setIsConfigOpen(true);
    };

    // Listen for OPEN_CHART_MODAL events from notifications
    useEffect(() => {
        const handleOpenChartModal = (event: Event) => {
            const customEvent = event as CustomEvent;
            const { url } = customEvent.detail || {};
            // Only open if this is the matching chart
            if (url === pngUrl && jobs[pngUrl]?.imageData) {
                setIsPngPreviewOpen(true);
            }
        };

        window.addEventListener('OPEN_CHART_MODAL', handleOpenChartModal);
        return () => window.removeEventListener('OPEN_CHART_MODAL', handleOpenChartModal);
    }, [pngUrl, jobs]);

    const renderActionButton = () => {
        // Show processing state if job is processing
        if (job.status === 'processing') {
            return (
                <Button
                    variant="outline"
                    onClick={handleViewProgressClick}
                    className="gap-2 border-amber-500/50 text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/30"
                    title="View Generation Progress"
                >
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                </Button>
            );
        }

        // Show ready state ONLY if we have data
        if (job.status === 'ready' && job.imageData) {
            return (
                <Button
                    variant="outline"
                    onClick={handleViewReportClick}
                    className="gap-2 border-green-500/50 text-green-600 hover:text-green-700 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-950/30"
                    title="View Generated Report"
                >
                    <Eye className="h-4 w-4" />
                    View Report
                </Button>
            );
        }

        // Error state
        if (job.status === 'error') {
            return (
                <Button
                    variant="destructive"
                    size="icon"
                    onClick={handleGenerateClick}
                    title="Retry Generation"
                >
                    <RefreshCw className="h-4 w-4" />
                </Button>
            );
        }

        // Default / Idle / Ready-but-empty state
        return (
            <Button
                variant="outline"
                size="icon"
                onClick={handleGenerateClick}
                title="Generate PNG Report"
            >
                <ImageIcon className="h-5 w-5" />
            </Button>
        );
    };

    return (
        <div className="flex flex-col h-full w-full space-y-4">
            {/* Chart Card */}
            <Card className="flex-1 w-full flex flex-col shadow-lg border-2 bg-card/30 backdrop-blur-md border-border/40">
                <CardHeader className="border-b bg-muted/20 pb-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-2xl">{title}</CardTitle>
                            {description && <CardDescription className="text-base mt-1">{description}</CardDescription>}
                        </div>
                        <div className="flex items-center gap-2">
                            {searchConfig && (
                                <div className="relative w-64 mr-2">
                                    <div className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            strokeWidth={1.5}
                                            stroke="currentColor"
                                            className="w-4 h-4"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                                            />
                                        </svg>
                                    </div>
                                    <input
                                        type="text"
                                        placeholder={searchConfig.placeholder || "Search..."}
                                        value={searchConfig.query}
                                        onChange={(e) => searchConfig.onQueryChange(e.target.value)}
                                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 pl-8"
                                    />
                                </div>
                            )}
                            {headerActions && (
                                <div className="mr-2">
                                    {headerActions}
                                </div>
                            )}
                            <Button
                                variant="outline"
                                size="icon"
                                onClick={handleOpenSettings}
                                title="Configure Parameters"
                            >
                                <Settings className="h-5 w-5" />
                            </Button>

                            {/* Dynamic Action Button */}
                            {renderActionButton()}

                        </div>
                    </div>
                </CardHeader>
                <CardContent className="flex-1 p-6 min-h-[500px] flex flex-col">
                    {/* Chart Area */}
                    <div className="flex-1 w-full relative">
                        {children}
                    </div>

                    {/* Navigation Footer */}
                    <div className="mt-6 flex items-center justify-between pt-4 border-t">
                        <Button
                            variant="ghost"
                            onClick={onPrev}
                            disabled={!hasPrev}
                            className="gap-2"
                        >
                            <ChevronLeft className="h-4 w-4" /> Previous Insight
                        </Button>

                        {/* Pagination Dots could go here */}

                        <Button
                            variant="ghost"
                            onClick={onNext}
                            disabled={!hasNext}
                            className="gap-2"
                        >
                            Next Insight <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Configuration Modal */}
            <Dialog open={isConfigOpen && !isPngPreviewOpen} onOpenChange={setIsConfigOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{isGeneratingPng ? `Generate Report: ${title}` : `Configure ${title}`}</DialogTitle>
                        <DialogDescription>
                            {isGeneratingPng
                                ? "Adjust parameters before generating the PNG report."
                                : "Adjust parameters for the live visualization."}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4 space-y-4">
                        {configContent}
                    </div>

                    <div className="flex justify-end pt-4 border-t gap-2">
                        {!isGeneratingPng && (
                            <Button variant="secondary" onClick={() => setIsConfigOpen(false)}>
                                Close
                            </Button>
                        )}
                        {isGeneratingPng && (
                            <Button
                                onClick={handleGenerateNow}
                                className="gap-2"
                            >
                                <ImageIcon className="h-4 w-4" /> Generate PNG Now
                            </Button>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* PNG Preview Modal */}
            <Dialog open={isPngPreviewOpen} onOpenChange={setIsPngPreviewOpen}>
                <DialogContent className="max-w-4xl w-full h-[80vh] flex flex-col">
                    <DialogHeader className="flex-shrink-0 flex flex-row items-center justify-between space-y-0">
                        <div>
                            <DialogTitle>
                                {job.status === 'processing' ? 'Generating Report...' :
                                    (job.status === 'ready' && job.imageData) ? 'Generated Report' : 'Report Generation'}
                            </DialogTitle>
                            <DialogDescription>
                                {job.status === 'processing'
                                    ? "Your report is being generated in the background."
                                    : (job.status === 'ready' && job.imageData)
                                        ? "Static image generated with current parameters."
                                        : "No report available."}
                            </DialogDescription>
                        </div>
                        {/* Only show regenerate if we have something or it failed, NOT if it's empty/processing */}
                        {(job.status === 'ready' && job.imageData) || job.status === 'error' ? (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleForceRefresh}
                                className="gap-2 text-muted-foreground hover:text-foreground"
                                title="Force regenerate image from server"
                            >
                                <RefreshCw className="h-4 w-4" />
                                Regenerate
                            </Button>
                        ) : null}
                    </DialogHeader>
                    <div className="flex-1 overflow-auto bg-muted/10 rounded-md border flex items-center justify-center p-4 relative">
                        {isPngPreviewOpen && (
                            <>
                                {/* Loading State */}
                                {job.status === 'processing' && (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 z-10 bg-background/80 backdrop-blur-sm">
                                        <Skeleton className="h-[400px] w-full max-w-2xl rounded-lg" />
                                        <div className="text-center space-y-2">
                                            <p className="font-semibold text-lg animate-pulse">Generating Visualization...</p>
                                            <p className="text-sm text-muted-foreground">This process is running in the background.</p>
                                            <p className="text-xs text-muted-foreground">You can close this window and wait comfortably.</p>
                                        </div>
                                    </div>
                                )}

                                {/* Error State */}
                                {job.status === 'error' && (
                                    <div className="flex flex-col items-center justify-center text-red-500">
                                        <p className="font-bold">Error</p>
                                        <p>{job.error}</p>
                                        <Button variant="outline" className="mt-4" onClick={() => generateImage(pngUrl, true, { type: 'chart', title, sourcePage: '/advanced-insights' })}>Retry</Button>
                                    </div>
                                )}

                                {/* Actual Image */}
                                {job.status === 'ready' && job.imageData && (
                                    <img
                                        src={job.imageData}
                                        alt={`${title} Report`}
                                        className="max-w-full max-h-full object-contain shadow-md"
                                    />
                                )}

                                {/* Ready but EMPTY State (The fix for "content is empty, template unknown") */}
                                {job.status === 'ready' && !job.imageData && (
                                    <div className="flex flex-col items-center justify-center space-y-4 text-center">
                                        <div className="bg-muted p-6 rounded-full">
                                            <ImageIcon className="h-12 w-12 text-muted-foreground" />
                                        </div>
                                        <div className="max-w-sm">
                                            <h3 className="font-semibold text-lg">No Report Generated</h3>
                                            <p className="text-sm text-muted-foreground mt-1">
                                                A report hasn't been generated for this configuration yet.
                                            </p>
                                        </div>
                                        <Button onClick={() => generateImage(pngUrl, true, { type: 'chart', title, sourcePage: '/advanced-insights' })} className="gap-2">
                                            <ImageIcon className="h-4 w-4" /> Generate Report Now
                                        </Button>
                                    </div>
                                )}

                                {/* Fallback for Idle State if Modal is Open (Shouldn't usually happen but good safety) */}
                                {job.status === 'idle' && (
                                    <div className="flex flex-col items-center justify-center space-y-4 text-center">
                                        <Button onClick={() => generateImage(pngUrl, true, { type: 'chart', title, sourcePage: '/advanced-insights' })} className="gap-2">
                                            <ImageIcon className="h-4 w-4" /> Generate Report
                                        </Button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
