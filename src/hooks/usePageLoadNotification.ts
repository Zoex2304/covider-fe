// ============================================================================
// FILE: src/hooks/usePageLoadNotification.ts
// Hook to show notifications when page data finishes loading
// Works even when user navigates away
// ============================================================================
import { useEffect, useRef } from 'react';
import { toast } from 'sonner';

/**
 * Options for page load notification
 */
export interface UsePageLoadNotificationOptions {
    /** Page/feature name for notification */
    pageName: string;

    /** Whether data is currently loading */
    isLoading: boolean;

    /** Whether data loaded successfully */
    isSuccess: boolean;

    /** Whether an error occurred */
    isError: boolean;

    /** Error message if any */
    error?: Error | null;

    /** Custom success message */
    successMessage?: string;

    /** Custom error message */
    errorMessage?: string;

    /** Disable notifications */
    disabled?: boolean;
}

/**
 * Hook to show notifications when page data loads
 * 
 * Shows toast notification when:
 * - Data finishes loading successfully
 * - Error occurs during loading
 * - Works even if user navigates away
 * 
 * @example
 * usePageLoadNotification({
 *   pageName: 'Dashboard',
 *   isLoading: query.isLoading,
 *   isSuccess: query.isSuccess,
 *   isError: query.isError,
 *   error: query.error,
 * });
 */
export function usePageLoadNotification(options: UsePageLoadNotificationOptions) {
    const {
        pageName,
        isLoading,
        isSuccess,
        isError,
        error,
        successMessage,
        errorMessage,
        disabled = false,
    } = options;

    const hasNotifiedRef = useRef(false);
    const wasLoadingRef = useRef(false);

    useEffect(() => {
        if (disabled) return;

        // Track loading state
        if (isLoading) {
            wasLoadingRef.current = true;
            hasNotifiedRef.current = false;
        }

        // Only notify if we were loading and now completed
        if (!isLoading && wasLoadingRef.current && !hasNotifiedRef.current) {
            if (isSuccess) {
                hasNotifiedRef.current = true;

                toast.success(`${pageName} Loaded`, {
                    description: successMessage || 'Data loaded successfully',
                });
            }

            if (isError) {
                hasNotifiedRef.current = true;

                const message = errorMessage || error?.message || 'Failed to load data';
                toast.error(`${pageName} Error`, {
                    description: message,
                });
            }
        }
    }, [pageName, isLoading, isSuccess, isError, error, successMessage, errorMessage, disabled]);
}
