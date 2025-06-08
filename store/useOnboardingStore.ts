import { create } from 'zustand';

type OnboardingState = {
  step: number;
  setStep: (step: number) => void;
  resetStep: () => void;
};

export const useOnboardingStore = create<OnboardingState>((set) => ({
  step: 1,
  setStep: (step) => set({ step }),
  resetStep: () => set({ step: 1 }),
})); 