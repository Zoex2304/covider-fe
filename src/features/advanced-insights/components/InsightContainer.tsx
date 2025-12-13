import { ReactNode, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ChevronLeft, ChevronRight, Settings, Image as ImageIcon, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useImageGeneration } from '../context/ImageGenerationContext';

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
    headerActions?: ReactNode; // Keep for other potential actions, but Search has priority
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
    // Access Global Generation Context
    const { jobs, generateImage } = useImageGeneration();
    const job = jobs[pngUrl] || { status: 'idle' };

    // Modal States
    const [isConfigOpen, setIsConfigOpen] = useState(false);
    const [isPngPreviewOpen, setIsPngPreviewOpen] = useState(false);

    // Track if we are in "Generate PNG" mode or just "Settings" mode
    const [isGeneratingPng, setIsGeneratingPng] = useState(false);

    // Trigger Generation
    const handleGenerateNow = () => {
        // Close config and open PNG preview
        setIsPngPreviewOpen(true);
        generateImage(pngUrl);
    };

    const handleForceRefresh = () => {
        generateImage(pngUrl, true);
    }

    const handleOpenSettings = () => {
        setIsGeneratingPng(false);
        setIsConfigOpen(true);
    };

    const handleOpenGeneratePng = () => {
        setIsGeneratingPng(true);
        setIsConfigOpen(true);
    };

    // Cleanup on unmount or when modal closes


    return (
        <div className="flex flex-col h-full w-full space-y-4">
            {/* Chart Card */}
            <Card className="flex-1 w-full flex flex-col shadow-lg border-2">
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
                            <Button
                                variant="outline"
                                size="icon"
                                onClick={handleOpenGeneratePng}
                                title="Generate PNG Report"
                            >
                                <ImageIcon className="h-5 w-5" />
                            </Button>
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
                            <DialogTitle>Generated Report</DialogTitle>
                            <DialogDescription>Static image generated with current parameters.</DialogDescription>
                        </div>
                        {job.status !== 'loading' && (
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
                        )}
                    </DialogHeader>
                    <div className="flex-1 overflow-auto bg-muted/10 rounded-md border flex items-center justify-center p-4 relative">
                        {isPngPreviewOpen && (
                            <>
                                {/* Loading State */}
                                {job.status === 'loading' && (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 z-10 bg-background/80 backdrop-blur-sm">
                                        <Skeleton className="h-[400px] w-full max-w-2xl rounded-lg" />
                                        <div className="text-center space-y-2">
                                            <p className="font-semibold text-lg animate-pulse">Generating Visualization...</p>
                                            <p className="text-sm text-muted-foreground">Please wait while the server processes your request.</p>
                                        </div>
                                    </div>
                                )}

                                {/* Error State */}
                                {job.status === 'error' && (
                                    <div className="flex flex-col items-center justify-center text-red-500">
                                        <p className="font-bold">Error</p>
                                        <p>{job.error}</p>
                                        <Button variant="outline" className="mt-4" onClick={() => generateImage(pngUrl, true)}>Retry</Button>
                                    </div>
                                )}

                                {/* Actual Image */}
                                {job.status === 'success' && job.objectUrl && (
                                    <img
                                        src={job.objectUrl}
                                        alt={`${title} Report`}
                                        className="max-w-full max-h-full object-contain shadow-md"
                                    />
                                )}
                            </>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
