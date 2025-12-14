import { cn } from "@/lib/utils";

interface MusicBarLoaderProps {
    className?: string;
    barCount?: number;
    text?: string;
}

export default function MusicBarLoader({
    className,
    barCount = 12,
    text
}: MusicBarLoaderProps) {
    return (
        <div className={cn("flex flex-col items-center justify-center gap-4", className)}>
            <div className="flex items-center gap-1.5 h-16">
                {Array.from({ length: barCount }).map((_, i) => (
                    <div
                        key={i}
                        className="w-2 bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.8)] animate-music-bar"
                        style={{
                            animationDelay: `${i * 0.1}s`,
                            animationDuration: `${0.6 + Math.random() * 0.4}s`,
                        }}
                    />
                ))}
            </div>
            {text && (
                <p className="text-sm text-muted-foreground animate-pulse">{text}</p>
            )}
        </div>
    );
}
