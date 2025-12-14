// ============================================================================
// FILE: src/config/notification.config.ts
// Notification system configuration - all constants centralized
// ============================================================================

/**
 * Notification types
 */
export type NotificationType = 'success' | 'error' | 'info' | 'warning' | 'processing';

/**
 * Notification action for toaster
 */
export interface NotificationAction {
    label: string;
    href?: string;
    onClick?: () => void;
}

/**
 * Notification configuration constants
 * 
 * All hardcoded values centralized here following DRY principles
 */
export const NOTIFICATION_CONFIG = {
    // Toast display settings
    TOAST: {
        DURATION: 5000, // 5 seconds
        POSITION: 'bottom-right' as const,
        MAX_TOASTS: 3,
    },

    // Long-running process thresholds
    THRESHOLDS: {
        LONG_RUNNING: 5000, // Show special UI after 5 seconds
        POLLING_INTERVAL: 2000, // Poll every 2 seconds
    },

    // User-facing messages (no hardcoded strings in components)
    MESSAGES: {
        PROCESSING: 'Processing your request...',
        PROCESSING_LONG: 'This may take a while. Feel free to navigate away.',
        COMPLETED: 'Processing complete!',
        ERROR: 'An error occurred during processing',
        NAVIGATE_PROMPT: 'View Results',
        CANCEL: 'Cancel',
        DISMISS: 'Dismiss',
    },

    // Icons for different notification types
    ICONS: {
        SUCCESS: '✓',
        ERROR: '✕',
        INFO: 'ℹ',
        WARNING: '⚠',
        PROCESSING: '⟳',
    },
} as const;

/**
 * Notification payload for completion events
 */
export interface NotificationPayload {
    title: string;
    message: string;
    type: NotificationType;
    action?: NotificationAction;
    duration?: number;
}
