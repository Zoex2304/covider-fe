import { Skeleton } from "@/components/ui/skeleton";

export function ChartSkeleton() {
    return (
        <div className="w-full h-full flex flex-col space-y-4 p-4">
            {/* Header/Controls Area Placeholder */}
            <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-[200px]" />
                <Skeleton className="h-8 w-[100px]" />
            </div>

            {/* Main Chart Area */}
            <div className="flex-1 w-full flex items-end justify-between space-x-2 relative min-h-[400px]">
                {/* Y-Axis Labels */}
                <div className="flex flex-col justify-between h-full py-2 pr-2">
                    <Skeleton className="h-3 w-8" />
                    <Skeleton className="h-3 w-8" />
                    <Skeleton className="h-3 w-8" />
                    <Skeleton className="h-3 w-8" />
                    <Skeleton className="h-3 w-8" />
                </div>

                {/* Chart Bars/Lines Simulation */}
                <Skeleton className="h-[40%] w-full rounded-t-lg opacity-20" />
                <Skeleton className="h-[60%] w-full rounded-t-lg opacity-30" />
                <Skeleton className="h-[80%] w-full rounded-t-lg opacity-40" />
                <Skeleton className="h-[50%] w-full rounded-t-lg opacity-30" />
                <Skeleton className="h-[70%] w-full rounded-t-lg opacity-20" />

                {/* Grid Lines Overlay */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                    <div className="w-full h-px bg-muted/20" />
                    <div className="w-full h-px bg-muted/20" />
                    <div className="w-full h-px bg-muted/20" />
                    <div className="w-full h-px bg-muted/20" />
                    <div className="w-full h-px bg-muted/20" />
                </div>
            </div>

            {/* X-Axis/Legend Area */}
            <div className="flex items-center justify-center space-x-8 pt-2">
                <div className="flex items-center space-x-2">
                    <Skeleton className="h-3 w-3 rounded-full" />
                    <Skeleton className="h-3 w-[80px]" />
                </div>
                <div className="flex items-center space-x-2">
                    <Skeleton className="h-3 w-3 rounded-full" />
                    <Skeleton className="h-3 w-[80px]" />
                </div>
            </div>
        </div>
    );
}
