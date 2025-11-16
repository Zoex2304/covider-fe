// ============================================================================
// FILE: src/components/feedback/LoadingOverlay.tsx
// Global loading overlay with backdrop
// ============================================================================

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingOverlayProps {
  isLoading: boolean;
  text?: string;
  backdrop?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export default function LoadingOverlay({
  isLoading,
  text = "Loading...",
  backdrop = true,
  size = "md",
  className,
}: LoadingOverlayProps) {
  if (!isLoading) return null;

  const sizeClasses = {
    sm: "h-6 w-6",
    md: "h-10 w-10",
    lg: "h-16 w-16",
  };

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center",
        backdrop && "bg-black/50 backdrop-blur-sm",
        className
      )}
    >
      <div className="flex flex-col items-center gap-4 rounded-lg bg-background p-6 shadow-lg">
        <Loader2
          className={cn("animate-spin text-primary", sizeClasses[size])}
        />
        {text && (
          <p className="text-sm font-medium text-muted-foreground">{text}</p>
        )}
      </div>
    </div>
  );
}
