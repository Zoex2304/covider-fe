
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { apiClient } from '@/services/api/client';

export type JobStatus = 'idle' | 'processing' | 'ready' | 'error';

export interface GenerationJob {
    status: JobStatus;
    imageData?: string; // Base64 string for persistence
    error?: string;
    timestamp: number;
}

interface ImageGenerationState {
    jobs: Record<string, GenerationJob>;
    startJob: (url: string) => void;
    setJobSuccess: (url: string, imageData: string) => void;
    setJobError: (url: string, error: string) => void;
    generateImage: (url: string, force?: boolean) => Promise<void>;
    resetJob: (url: string) => void;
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

            startJob: (url: string) => set((state) => ({
                jobs: {
                    ...state.jobs,
                    [url]: { status: 'processing', timestamp: Date.now() }
                }
            })),

            setJobSuccess: (url: string, imageData: string) => set((state) => ({
                jobs: {
                    ...state.jobs,
                    [url]: { status: 'ready', imageData, timestamp: Date.now(), error: undefined }
                }
            })),

            setJobError: (url: string, error: string) => set((state) => ({
                jobs: {
                    ...state.jobs,
                    [url]: { status: 'error', error, timestamp: Date.now() }
                }
            })),

            resetJob: (url: string) => set((state) => {
                const newJobs = { ...state.jobs };
                delete newJobs[url];
                return { jobs: newJobs };
            }),

            generateImage: async (url: string, force: boolean = false) => {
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

                startJob(url);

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
