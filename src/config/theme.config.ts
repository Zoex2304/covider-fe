// ============================================================================
// FILE: src/config/theme.config.ts
// Centralized theme configuration for consistent UI coloring
// ============================================================================

export const STATUS_COLORS = {
    // Confirmed / Info - Blue
    INFO: {
        bg: "bg-blue-100 dark:bg-blue-950/30",
        border: "border-blue-200 dark:border-blue-800",
        text: "text-blue-700 dark:text-blue-300",
        title: "text-blue-600 dark:text-blue-400", // For labels/titles (slightly lighter/darker)
    },
    // Deaths / Error - Red
    ERROR: {
        bg: "bg-red-100 dark:bg-red-950/30",
        border: "border-red-200 dark:border-red-800",
        text: "text-red-700 dark:text-red-300",
        title: "text-red-600 dark:text-red-400",
    },
    // Recovered / Success - Green
    SUCCESS: {
        bg: "bg-green-100 dark:bg-green-950/30",
        border: "border-green-200 dark:border-green-800",
        text: "text-green-700 dark:text-green-300",
        title: "text-green-600 dark:text-green-400",
    },
    // Active / Warning - Orange
    WARNING: {
        bg: "bg-orange-100 dark:bg-orange-950/30",
        border: "border-orange-200 dark:border-orange-800",
        text: "text-orange-700 dark:text-orange-300",
        title: "text-orange-600 dark:text-orange-400",
    },
} as const;

// Helper to combine classes for a container (like a card or toast)
// Usage: className={getThemeClasses('SUCCESS')}
export const getThemeClasses = (status: keyof typeof STATUS_COLORS) => {
    const colors = STATUS_COLORS[status];
    return `${colors.bg} ${colors.border} ${colors.text}`;
};

// For Toaster, we need specific group-[.toaster] prefixes, so we might need a separate helper
// or just string interpolation in the component.
export const getToasterClasses = (status: keyof typeof STATUS_COLORS) => {
    const colors = STATUS_COLORS[status];
    // Map standard classes to sonner group prefixes
    // Use group-data-[theme=dark] which is more robust for sonner's internal state than global dark class
    const prefix = (classes: string) => classes.split(' ').map(c => {
        if (c.startsWith('dark:')) {
            return `group-data-[theme=dark]:${c.replace('dark:', '')}`;
        }
        return `group-[.toaster]:${c}`;
    }).join(' ');

    return `${prefix(colors.bg)} ${prefix(colors.border)} ${prefix(colors.text)}`;
};
