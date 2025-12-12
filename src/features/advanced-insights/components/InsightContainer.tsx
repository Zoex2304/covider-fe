import { ReactNode, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ChevronLeft, ChevronRight, Settings, Image as ImageIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { apiClient } from '@/services/api/client';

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
}: InsightContainerProps) {
    // Modal States
    const [isConfigOpen, setIsConfigOpen] = useState(false);
    const [isPngPreviewOpen, setIsPngPreviewOpen] = useState(false);

    // Track if we are in "Generate PNG" mode or just "Settings" mode
    const [isGeneratingPng, setIsGeneratingPng] = useState(false);

    // States for PNG generation
    const [isLoadingImage, setIsLoadingImage] = useState(false);
    const [activePngUrl, setActivePngUrl] = useState('');
    const [generationError, setGenerationError] = useState<string | null>(null);

    // Helper to fetch Blob
    const fetchAndDisplayPng = async () => {
        try {
            setIsLoadingImage(true);
            setGenerationError(null);

            // Revoke previous URL to avoid memory leaks
            if (activePngUrl) {
                URL.revokeObjectURL(activePngUrl);
                setActivePngUrl('');
            }

            // Use apiClient to fetch the blob
            // pngUrl contains the relative path like '/api/v1/...'
            const response = await apiClient.get(pngUrl, {
                responseType: 'blob',
                timeout: 0, // No timeout as requested
            });

            const blob = response.data;
            if (!(blob instanceof Blob)) {
                throw new Error("Invalid response type. Expected a file.");
            }

            const objectUrl = URL.createObjectURL(blob);
            setActivePngUrl(objectUrl);
            setIsLoadingImage(false);

        } catch (err: any) {
            console.error("Failed to generate PNG:", err);
            setGenerationError(err.message || "Failed to generate report.");
            setIsLoadingImage(false);
        }
    };

    const handleOpenSettings = () => {
        setIsGeneratingPng(false);
        setIsConfigOpen(true);
    };

    const handleOpenGeneratePng = () => {
        setIsGeneratingPng(true);
        setIsConfigOpen(true);
    };

    const handleGenerateNow = () => {
        // Close config and open PNG preview
        setIsPngPreviewOpen(true);
        // Trigger fetch
        fetchAndDisplayPng();
    };

    // Cleanup on unmount or when modal closes
    useEffect(() => {
        if (!isPngPreviewOpen && activePngUrl) {
            URL.revokeObjectURL(activePngUrl);
            setActivePngUrl('');
        }
    }, [isPngPreviewOpen]);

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
                    </DialogHeader>
                    <div className="flex-1 overflow-auto bg-muted/10 rounded-md border flex items-center justify-center p-4 relative">
                        {isPngPreviewOpen && (
                            <>
                                {/* Loading State */}
                                {isLoadingImage && (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 z-10 bg-background/80 backdrop-blur-sm">
                                        <Skeleton className="h-[400px] w-full max-w-2xl rounded-lg" />
                                        <div className="text-center space-y-2">
                                            <p className="font-semibold text-lg animate-pulse">Generating Visualization...</p>
                                            <p className="text-sm text-muted-foreground">Please wait while the server processes your request.</p>
                                        </div>
                                    </div>
                                )}

                                {/* Error State */}
                                {generationError && !isLoadingImage && (
                                    <div className="flex flex-col items-center justify-center text-red-500">
                                        <p className="font-bold">Error</p>
                                        <p>{generationError}</p>
                                        <Button variant="outline" className="mt-4" onClick={fetchAndDisplayPng}>Retry</Button>
                                    </div>
                                )}

                                {/* Actual Image */}
                                {!isLoadingImage && !generationError && activePngUrl && (
                                    <img
                                        src={activePngUrl}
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
