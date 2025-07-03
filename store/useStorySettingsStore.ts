import { create } from 'zustand';
import { persist } from 'zustand/middleware';


// ============================================================================
// STORY READING SETTINGS STORE
// ============================================================================


interface StorySettings {
 // Font & Typography
 fontFamily: string;
 fontSize: number;
 lineSpacing: number;
  // Reading Preferences 
 showTranslation: boolean;
 highlightNewWords: boolean;
 highlightLearningWords: boolean;
  // Audio Settings
 autoPlayAudio: boolean;
 audioPlaybackSpeed: number;
  // Display Settings
 nightMode: boolean;
 pageTransition: 'slide' | 'fade' | 'none';
  // Reading Progress
 tokensPerPage: number;
 autoAdvancePage: boolean;
  // Analytics
 readingGoalMinutes: number;
 trackReadingTime: boolean;
}


interface StorySettingsStore extends StorySettings {
 // Font Actions
 setFontFamily: (fontFamily: string) => void;
 setFontSize: (fontSize: number) => void;
 setLineSpacing: (lineSpacing: number) => void;
 increaseFontSize: () => void;
 decreaseFontSize: () => void;
  // Reading Preference Actions
 setShowTranslation: (show: boolean) => void;
 setHighlightNewWords: (highlight: boolean) => void;
 setHighlightLearningWords: (highlight: boolean) => void;
 toggleTranslation: () => void;
  // Audio Actions
 setAutoPlayAudio: (autoPlay: boolean) => void;
 setAudioPlaybackSpeed: (speed: number) => void;
  // Display Actions
 setNightMode: (nightMode: boolean) => void;
 setPageTransition: (transition: 'slide' | 'fade' | 'none') => void;
 toggleNightMode: () => void;
  // Reading Progress Actions
 setTokensPerPage: (tokens: number) => void;
 setAutoAdvancePage: (autoAdvance: boolean) => void;
  // Analytics Actions
 setReadingGoalMinutes: (minutes: number) => void;
 setTrackReadingTime: (track: boolean) => void;
  // Utility Actions
 resetToDefaults: () => void;
 getOptimalSettings: () => Partial<StorySettings>;
}


const DEFAULT_SETTINGS: StorySettings = {
 // Font & Typography Defaults
 fontFamily: 'System',
 fontSize: 18,
 lineSpacing: 1.5,
  // Reading Preferences Defaults
 showTranslation: false,
 highlightNewWords: true,
 highlightLearningWords: true,
  // Audio Settings Defaults
 autoPlayAudio: false,
 audioPlaybackSpeed: 1.0,
  // Display Settings Defaults
 nightMode: false,
 pageTransition: 'slide',
  // Reading Progress Defaults
 tokensPerPage: 100,
 autoAdvancePage: false,
  // Analytics Defaults
 readingGoalMinutes: 30,
 trackReadingTime: true,
};


export const useStorySettingsStore = create<StorySettingsStore>()(
 persist(
   (set, get) => ({
     ...DEFAULT_SETTINGS,
    
     // Font Actions
     setFontFamily: (fontFamily) => set({ fontFamily }),
     setFontSize: (fontSize) => set({ fontSize: Math.max(12, Math.min(36, fontSize)) }),
     setLineSpacing: (lineSpacing) => set({ lineSpacing: Math.max(1.0, Math.min(3.0, lineSpacing)) }),
     increaseFontSize: () => {
       const current = get().fontSize;
       set({ fontSize: Math.min(36, current + 1) });
     },
     decreaseFontSize: () => {
       const current = get().fontSize;
       set({ fontSize: Math.max(12, current - 1) });
     },
    
     // Reading Preference Actions
     setShowTranslation: (showTranslation) => set({ showTranslation }),
     setHighlightNewWords: (highlightNewWords) => set({ highlightNewWords }),
     setHighlightLearningWords: (highlightLearningWords) => set({ highlightLearningWords }),
     toggleTranslation: () => set(state => ({ showTranslation: !state.showTranslation })),
    
     // Audio Actions
     setAutoPlayAudio: (autoPlayAudio) => set({ autoPlayAudio }),
     setAudioPlaybackSpeed: (audioPlaybackSpeed) => set({
       audioPlaybackSpeed: Math.max(0.5, Math.min(2.0, audioPlaybackSpeed))
     }),
    
     // Display Actions
     setNightMode: (nightMode) => set({ nightMode }),
     setPageTransition: (pageTransition) => set({ pageTransition }),
     toggleNightMode: () => set(state => ({ nightMode: !state.nightMode })),
    
     // Reading Progress Actions
     setTokensPerPage: (tokensPerPage) => set({ tokensPerPage: Math.max(20, Math.min(200, tokensPerPage)) }),
     setAutoAdvancePage: (autoAdvancePage) => set({ autoAdvancePage }),
    
     // Analytics Actions
     setReadingGoalMinutes: (readingGoalMinutes) => set({ readingGoalMinutes: Math.max(5, Math.min(480, readingGoalMinutes)) }),
     setTrackReadingTime: (trackReadingTime) => set({ trackReadingTime }),
    
     // Utility Actions
     resetToDefaults: () => set(DEFAULT_SETTINGS),
    
     getOptimalSettings: () => {
       const state = get();
      
       // Calculate optimal tokens per page based on font size and line spacing
       const optimalTokensPerPage = Math.max(20, Math.floor(400 / (state.fontSize * state.lineSpacing)) * 5);
      
       return {
         tokensPerPage: optimalTokensPerPage,
         // Add more intelligent optimizations here
       };
     },
   }),
   {
     name: 'story-settings-storage',
    
     // Only persist essential settings for performance
     partialize: (state) => ({
       fontFamily: state.fontFamily,
       fontSize: state.fontSize,
       lineSpacing: state.lineSpacing,
       showTranslation: state.showTranslation,
       highlightNewWords: state.highlightNewWords,
       highlightLearningWords: state.highlightLearningWords,
       autoPlayAudio: state.autoPlayAudio,
       audioPlaybackSpeed: state.audioPlaybackSpeed,
       nightMode: state.nightMode,
       pageTransition: state.pageTransition,
       tokensPerPage: state.tokensPerPage,
       autoAdvancePage: state.autoAdvancePage,
       readingGoalMinutes: state.readingGoalMinutes,
       trackReadingTime: state.trackReadingTime,
     }),
    
     // Version control for settings migration
     version: 1,
     migrate: (persistedState: any, version: number) => {
       if (version === 0) {
         // Migrate from v0 to v1 if needed
         return {
           ...DEFAULT_SETTINGS,
           ...persistedState,
         };
       }
       return persistedState;
     },
   }
 )
);

