import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { apiClient } from '@/services/api/client';

export type JobStatus = 'idle' | 'loading' | 'success' | 'error';

export interface GenerationJob {
    status: JobStatus;
    blob?: Blob;
    objectUrl?: string; // For preview
    error?: string;
}

interface ImageGenerationContextType {
    jobs: Record<string, GenerationJob>; // Keyed by pngUrl
    generateImage: (url: string, force?: boolean) => void;
    clearJob: (url: string) => void;
}

const ImageGenerationContext = createContext<ImageGenerationContextType | undefined>(undefined);

export function ImageGenerationProvider({ children }: { children: ReactNode }) {
    const [jobs, setJobs] = useState<Record<string, GenerationJob>>({});

    // Cleanup object URLs on unmount to prevent leaks
    useEffect(() => {
        return () => {
            Object.values(jobs).forEach(job => {
                if (job.objectUrl) URL.revokeObjectURL(job.objectUrl);
            });
        };
    }, []);

    const generateImage = useCallback(async (url: string, force: boolean = false) => {
        // If already success and not forcing, do nothing (or we could just return)
        if (!force && jobs[url]?.status === 'success') {
            return;
        }

        // Set to loading
        setJobs(prev => ({
            ...prev,
            [url]: { ...prev[url], status: 'loading', error: undefined }
        }));

        try {
            // Check LocalStorage Cache first if not forcing
            const cacheKey = `png_cache_${url}`;
            if (!force) {
                const cachedBase64 = localStorage.getItem(cacheKey);
                if (cachedBase64) {
                    try {
                        // Magic Bytes Validation Logic Reuse
                        const byteCharacters = atob(cachedBase64.split(',')[1]);
                        const byteNumbers = new Array(byteCharacters.length);
                        for (let i = 0; i < byteCharacters.length; i++) {
                            byteNumbers[i] = byteCharacters.charCodeAt(i);
                        }
                        const byteArray = new Uint8Array(byteNumbers);
                        const isPng = byteArray[0] === 0x89 && byteArray[1] === 0x50 && byteArray[2] === 0x4E && byteArray[3] === 0x47;

                        if (!isPng) throw new Error("Invalid PNG cache signature");

                        const blob = new Blob([byteArray], { type: 'image/png' });
                        const objectUrl = URL.createObjectURL(blob);

                        setJobs(prev => ({
                            ...prev,
                            [url]: { status: 'success', blob, objectUrl }
                        }));
                        return;
                    } catch (e) {
                        console.warn("Cache validation failed", e);
                        localStorage.removeItem(cacheKey);
                    }
                }
            }

            // Fetch from API
            const response = await apiClient.get(url, {
                responseType: 'blob',
                timeout: 0, // No timeout
            });

            const blob = response.data;

            // Check JSON error
            if (response.headers['content-type']?.includes('application/json') || blob.type === 'application/json') {
                throw new Error("Server returned JSON instead of an image.");
            }

            if (!(blob instanceof Blob)) {
                throw new Error("Invalid response type");
            }

            const objectUrl = URL.createObjectURL(blob);

            // Update Cache
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            reader.onloadend = () => {
                const base64data = reader.result as string;
                if (base64data && base64data.startsWith('data:image/png')) {
                    try {
                        localStorage.setItem(cacheKey, base64data);
                    } catch (e: any) {
                        if (e.name === 'QuotaExceededError') {
                            // Simple eviction strategy
                            Object.keys(localStorage).forEach(key => {
                                if (key.startsWith('png_cache_')) localStorage.removeItem(key);
                            });
                        }
                    }
                }
            };

            setJobs(prev => ({
                ...prev,
                [url]: { status: 'success', blob, objectUrl }
            }));

        } catch (error: any) {
            setJobs(prev => ({
                ...prev,
                [url]: { status: 'error', error: error.message || "Failed to generate image" }
            }));
        }
    }, [jobs]); // jobs dependency might be too aggressive if we don't check inside? No, we need it for state updates logic? 
    // Actually, 'jobs' in dependency array for 'generateImage' is risky if we call it inside effects.
    // Better to use functional update form for setJobs and remove 'jobs' dependency from useCallback.
    // Let's refine the useCallback dependency below.

    // Corrected generateImage dependency
    const generateImageRefined = useCallback(async (url: string, force: boolean = false) => {
        setJobs(prev => {
            // If already loading and not force, skip? 
            // Ideally we want to allow 'retry' even if loading? No, usually not.
            if (!force && prev[url]?.status === 'loading') return prev;

            return {
                ...prev,
                [url]: { ...prev[url], status: 'loading', error: undefined }
            };
        });

        // Async Execution
        (async () => {
            try {
                // ... (Logic from above)
                // Check LocalStorage Cache first if not forcing
                const cacheKey = `png_cache_${url}`;
                if (!force) {
                    const cachedBase64 = localStorage.getItem(cacheKey);
                    if (cachedBase64) {
                        try {
                            const byteCharacters = atob(cachedBase64.split(',')[1]);
                            const byteNumbers = new Array(byteCharacters.length);
                            for (let i = 0; i < byteCharacters.length; i++) {
                                byteNumbers[i] = byteCharacters.charCodeAt(i);
                            }
                            const byteArray = new Uint8Array(byteNumbers);
                            const isPng = byteArray[0] === 0x89 && byteArray[1] === 0x50 && byteArray[2] === 0x4E && byteArray[3] === 0x47;
                            if (!isPng) throw new Error("Invalid PNG cache signature");

                            const blob = new Blob([byteArray], { type: 'image/png' });
                            const objectUrl = URL.createObjectURL(blob);

                            setJobs(prev => ({ ...prev, [url]: { status: 'success', blob, objectUrl } }));
                            return;
                        } catch (e) {
                            localStorage.removeItem(cacheKey);
                        }
                    }
                }

                // API Call
                const response = await apiClient.get(url, { responseType: 'blob', timeout: 0 });
                const blob = response.data;

                if (response.headers['content-type']?.includes('application/json') || blob.type === 'application/json') {
                    throw new Error("Server returned JSON.");
                }

                const objectUrl = URL.createObjectURL(blob);

                // Cache Save
                const reader = new FileReader();
                reader.readAsDataURL(blob);
                reader.onloadend = () => {
                    const base64data = reader.result as string;
                    if (base64data?.startsWith('data:image/png')) {
                        try { localStorage.setItem(cacheKey, base64data); } catch (e: any) {
                            if (e.name === 'QuotaExceededError') {
                                Object.keys(localStorage).forEach(k => k.startsWith('png_cache_') && localStorage.removeItem(k));
                            }
                        }
                    }
                };

                setJobs(prev => ({ ...prev, [url]: { status: 'success', blob, objectUrl } }));

            } catch (error: any) {
                setJobs(prev => ({ ...prev, [url]: { status: 'error', error: error.message } }));
            }
        })();

    }, []);

    const clearJob = useCallback((url: string) => {
        setJobs(prev => {
            const newJobs = { ...prev };
            // Revoke URL if exists
            if (newJobs[url]?.objectUrl) URL.revokeObjectURL(newJobs[url].objectUrl!);
            delete newJobs[url];
            return newJobs;
        });
    }, []);

    return (
        <ImageGenerationContext.Provider value={{ jobs, generateImage: generateImageRefined, clearJob }}>
            {children}
        </ImageGenerationContext.Provider>
    );
}

export function useImageGeneration() {
    const context = useContext(ImageGenerationContext);
    if (!context) {
        throw new Error("useImageGeneration must be used within an ImageGenerationProvider");
    }
    return context;
}
