// ============================================================================
// FILE: src/components/feedback/LoadingSpinner.tsx
// ============================================================================
import MusicBarLoader from "./MusicBarLoader";
import { cn } from "@/utils/cn";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  text?: string;
}

export default function LoadingSpinner({
  size = "md",
  className,
  text,
}: LoadingSpinnerProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2",
        className
      )}
    >
      <MusicBarLoader text={text} />
    </div>
  );
}
