
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { apiClient } from '@/services/api/client';
import { notificationService } from "@/services/NotificationService";

// Maximum number of images to cache (to prevent localStorage quota errors)
const MAX_CACHED_IMAGES = 10;

export type JobStatus = 'idle' | 'processing' | 'ready' | 'error';

export interface GenerationJob {
    status: JobStatus;
    imageData?: string; // Base64 string for persistence
    error?: string;
    timestamp: number;
    lastAccessedAt: number; // For LRU eviction
    metadata?: { type: 'population' | 'report' | 'chart', title?: string, reportId?: string, sourcePage?: string };
}

interface ImageGenerationState {
    jobs: Record<string, GenerationJob>;
    startJob: (url: string, metadata?: GenerationJob['metadata']) => void;
    setJobSuccess: (url: string, imageData: string) => void;
    setJobError: (url: string, error: string) => void;
    generateImage: (url: string, force?: boolean, metadata?: GenerationJob['metadata']) => Promise<void>;
    resetJob: (url: string) => void;
    markJobAccessed: (url: string) => void; // Mark job as accessed for LRU
    evictLRU: () => void; // Evict least recently used job
}

// Helper to validate PNG magic bytes
const isValidPng = (base64: string): boolean => {
    try {
        const byteCharacters = atob(base64.split(',')[1]);
        if (byteCharacters.length < 8) return false;
        // const width = byteCharacters.charCodeAt(0); // Simple check
        // Full check
        const header = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];
        for (let i = 0; i < 8; i++) {
            if (byteCharacters.charCodeAt(i) !== header[i]) return false;
        }
        return true;
    } catch {
        return false;
    }
};

export const useImageGenerationStore = create<ImageGenerationState>()(
    persist(
        (set, get) => ({
            jobs: {},

            startJob: (url: string, metadata) => set((state) => ({
                jobs: {
                    ...state.jobs,
                    [url]: {
                        status: 'processing',
                        timestamp: Date.now(),
                        lastAccessedAt: Date.now(),
                        metadata
                    }
                }
            })),

            // ... imports


            // ... existing code

            setJobSuccess: (url: string, imageData: string) => {
                const { evictLRU } = get();
                const job = get().jobs[url]; // Get current job to access metadata

                // Count current ready jobs with imageData
                const readyJobs = Object.values(get().jobs).filter(
                    job => job.status === 'ready' && job.imageData
                );

                // If we're at capacity, evict LRU before adding new image
                if (readyJobs.length >= MAX_CACHED_IMAGES) {
                    evictLRU();
                }

                set((state) => ({
                    jobs: {
                        ...state.jobs,
                        [url]: {
                            status: 'ready',
                            imageData,
                            timestamp: Date.now(),
                            lastAccessedAt: Date.now(),
                            error: undefined,
                            metadata: job?.metadata // Preserve metadata
                        }
                    }
                }));

                // Notify User based on context
                const type = job?.metadata?.type || 'population'; // Default for backward compatibility
                const title = job?.metadata?.title || 'Result Ready';

                notificationService.notify({
                    title: "Image Processed Successfully",
                    message: `${title} is ready to view.`,
                    type: "success",
                    action: {
                        label: "View Result",
                        onClick: () => {
                            // Navigate to source page first
                            const targetPage = job?.metadata?.sourcePage;

                            // For charts, just navigate to the page (user can click the chart's View button there)
                            if (type === 'chart') {
                                if (targetPage && window.location.pathname !== targetPage) {
                                    window.location.href = targetPage;
                                    // Store event to dispatch after navigation
                                    sessionStorage.setItem('pendingModalEvent', JSON.stringify({
                                        eventType: 'OPEN_CHART_MODAL',
                                        detail: { url }
                                    }));
                                } else {
                                    // Already on page, just open the modal
                                    window.dispatchEvent(new CustomEvent('OPEN_CHART_MODAL', {
                                        detail: { url }
                                    }));
                                }
                                return;
                            }

                            // For population/report, navigate and open modal
                            if (targetPage && window.location.pathname !== targetPage) {
                                window.location.href = targetPage;
                                // Store event to dispatch after navigation
                                const eventType = type === 'population' ? 'OPEN_POPULATION_MODAL' : 'OPEN_REPORT_MODAL';
                                const eventDetail = type === 'report' ? { url, reportId: job?.metadata?.reportId } : undefined;
                                sessionStorage.setItem('pendingModalEvent', JSON.stringify({ eventType, detail: eventDetail }));
                            } else {
                                // Already on correct page, just open modal
                                if (type === 'population') {
                                    window.dispatchEvent(new CustomEvent('OPEN_POPULATION_MODAL'));
                                } else if (type === 'report') {
                                    window.dispatchEvent(new CustomEvent('OPEN_REPORT_MODAL', {
                                        detail: { url, reportId: job?.metadata?.reportId }
                                    }));
                                }
                            }
                        }
                    }
                });
            },

            setJobError: (url: string, error: string) => set((state) => ({
                jobs: {
                    ...state.jobs,
                    [url]: { status: 'error', error, timestamp: Date.now(), lastAccessedAt: Date.now() }
                }
            })),

            resetJob: (url: string) => set((state) => {
                const newJobs = { ...state.jobs };
                delete newJobs[url];
                return { jobs: newJobs };
            }),

            markJobAccessed: (url: string) => {
                const job = get().jobs[url];
                if (job) {
                    // Update lastAccessedAt when job is accessed
                    set((state) => ({
                        jobs: {
                            ...state.jobs,
                            [url]: { ...job, lastAccessedAt: Date.now() }
                        }
                    }));
                }
            },

            evictLRU: () => {
                const { jobs } = get();

                // Find all ready jobs with imageData (these are the cached images)
                const cachedJobs = Object.entries(jobs)
                    .filter(([, job]) => job.status === 'ready' && job.imageData)
                    .sort(([, a], [, b]) => a.lastAccessedAt - b.lastAccessedAt);

                // Remove the least recently accessed job
                if (cachedJobs.length > 0) {
                    const [urlToEvict] = cachedJobs[0];
                    set((state) => {
                        const newJobs = { ...state.jobs };
                        delete newJobs[urlToEvict];
                        return { jobs: newJobs };
                    });
                }
            },

            generateImage: async (url: string, force: boolean = false, metadata?: GenerationJob['metadata']) => {
                const { jobs, startJob, setJobSuccess, setJobError } = get();
                const existingJob = jobs[url];

                // If already ready and not forcing, do nothing
                if (!force && existingJob?.status === 'ready' && existingJob.imageData) {
                    // specific validation could happen here if needed, but we assume store state is valid
                    return;
                }

                // If currently processing and less than 5 minutes old, assume it's running (or let UI handle it)
                // But since we are "resuming" logic, if this function is called, it usually means we want to trigger it.
                // However, button click triggers this.

                startJob(url, metadata);

                try {
                    // 1. Check if we already have it in state (if we are just "resuming" a processing one that failed? No, this is fresh start logic)
                    // Actually, if we are 'processing' in state on mount, we might auto-call this.

                    const response = await apiClient.get(url, {
                        responseType: 'blob',
                        timeout: 0,
                    });

                    const blob = response.data;

                    if (response.headers['content-type']?.includes('application/json') || blob.type === 'application/json') {
                        throw new Error("Server returned JSON instead of an image.");
                    }

                    if (!(blob instanceof Blob)) {
                        throw new Error("Invalid response type");
                    }

                    const reader = new FileReader();
                    reader.readAsDataURL(blob);
                    reader.onloadend = () => {
                        const base64data = reader.result as string;
                        if (base64data && base64data.startsWith('data:image/png')) {
                            // Validate Magic Bytes?
                            if (isValidPng(base64data)) {
                                setJobSuccess(url, base64data);
                            } else {
                                setJobError(url, "Generated data is not a valid PNG.");
                            }
                        } else {
                            setJobError(url, "Invalid image format received.");
                        }
                    };
                    reader.onerror = () => {
                        setJobError(url, "Failed to read blob data.");
                    }

                } catch (error) {
                    const message = error instanceof Error ? error.message : "Failed to generate image.";
                    setJobError(url, message);
                }
            }
        }),
        {
            name: 'covider-image-generation-storage', // unique name
            storage: createJSONStorage(() => localStorage),
        }
    )
);
