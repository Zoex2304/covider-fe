import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type BackgroundType = 'aurora' | 'darkveil' | 'iridescence';

interface BackgroundState {
    background: BackgroundType;
    setBackground: (background: BackgroundType) => void;
}

export const useBackgroundStore = create<BackgroundState>()(
    persist(
        (set) => ({
            background: 'aurora',
            setBackground: (background) => set({ background }),
        }),
        {
            name: 'background-storage',
        }
    )
);
