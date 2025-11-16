// ============================================================================
// FILE: src/features/reports/components/CustomAlert.tsx
// Custom Alert component with proper icon positioning
// ============================================================================

import * as React from "react";
import { cn } from "@/lib/utils";
import { AlertCircle, CheckCircle2, Info, Loader2 } from "lucide-react";

interface CustomAlertProps {
  variant?: "default" | "success" | "error" | "info" | "loading";
  children: React.ReactNode;
  className?: string;
}

export function CustomAlert({
  variant = "default",
  children,
  className,
}: CustomAlertProps) {
  const variantStyles = {
    default:
      "border-gray-200 bg-gray-50 dark:bg-gray-950/20 dark:border-gray-800",
    success:
      "border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-800",
    error: "border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-800",
    info: "border-blue-200 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-800",
    loading:
      "border-blue-200 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-800",
  };

  const iconStyles = {
    default: "text-gray-600 dark:text-gray-400",
    success: "text-green-600 dark:text-green-400",
    error: "text-red-600 dark:text-red-400",
    info: "text-blue-600 dark:text-blue-400",
    loading: "text-blue-600 dark:text-blue-400",
  };

  const Icon = {
    default: Info,
    success: CheckCircle2,
    error: AlertCircle,
    info: Info,
    loading: Loader2,
  }[variant];

  return (
    <div
      className={cn(
        "relative w-full rounded-lg border p-4",
        variantStyles[variant],
        className
      )}
    >
      <div className="flex gap-3">
        <Icon
          className={cn(
            "h-5 w-5 flex-shrink-0 mt-0.5",
            iconStyles[variant],
            variant === "loading" && "animate-spin"
          )}
        />
        <div className="flex-1 space-y-1">{children}</div>
      </div>
    </div>
  );
}

interface CustomAlertDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

export function CustomAlertDescription({
  children,
  className,
}: CustomAlertDescriptionProps) {
  return <div className={cn("text-sm", className)}>{children}</div>;
}
