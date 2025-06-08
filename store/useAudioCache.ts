import { create } from 'zustand';

type AudioCacheState = {
  cache: Record<string, string>;
  setAudioID: (term: string, audioID: string) => void;
  clearAudioCache: () => void;
};

export const useAudioCache = create<AudioCacheState>((set) => ({
  cache: {},
  setAudioID: (term, audioID) =>
    set((state) => ({ cache: { ...state.cache, [term]: audioID } })),
  clearAudioCache: () => set({ cache: {} }),
})); 