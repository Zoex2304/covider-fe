import { cn } from "@/lib/utils";

import type { TooltipProps } from 'recharts';

interface CustomChartTooltipProps extends TooltipProps<number, string> {
    className?: string;
    hideLabel?: boolean;
}

/**
 * A reusable chart tooltip component that adapts to the application theme using
 * Shadcn UI's CSS variables (bg-popover, text-popover-foreground, etc.).
 */
export function CustomChartTooltip({
    active,
    payload,
    label,
    className,
    hideLabel = false,
}: CustomChartTooltipProps) {
    if (!active || !payload?.length) {
        return null;
    }

    // Helper to format values elegantly
    const formatValue = (value: number | string) => {
        if (typeof value === 'number') {
            return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
        }
        return value;
    };

    return (
        <div
            className={cn(
                "rounded-lg border bg-popover px-3 py-2 shadow-xl backdrop-blur-md",
                "grid min-w-[8rem] items-start gap-1.5",
                className
            )}
        >
            {!hideLabel && (
                <div className="font-semibold text-popover-foreground mb-1">
                    {label}
                </div>
            )}
            <div className="grid gap-1.5">
                {payload.map((item, index) => {
                    const key = `${item.name || item.dataKey}-${index}`;
                    // Resolve color: prefer payload color, then stroke, then fill
                    const color = item.color || item.stroke || item.fill || "#888";

                    return (
                        <div
                            key={key}
                            className="flex w-full items-center gap-2"
                        >
                            <div
                                className="h-2 w-2 rounded-full ring-1 ring-inset ring-foreground/20"
                                style={{ backgroundColor: color }}
                            />
                            <div className="flex flex-1 justify-between items-center gap-4 text-xs">
                                <span className="text-muted-foreground">{item.name}</span>
                                <span className="font-mono font-medium text-popover-foreground">
                                    {formatValue(item.value ?? '')}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
