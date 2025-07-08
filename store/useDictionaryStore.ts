import { create } from 'zustand';

interface DictionaryDefinition {
  term: string;
  language: string;
  definition: any; // Replace 'any' with your actual definition type if available
}

interface DictionaryStore {
  definitions: Record<string, any>; // key: `${language}:${term}`
  setDefinitions: (defs: DictionaryDefinition[]) => void;
  getDefinition: (language: string, term: string) => any | undefined;
  clearDefinitions: () => void;
}

export const useDictionaryStore = create<DictionaryStore>((set, get) => ({
  definitions: {},
  setDefinitions: (defs) => {
    const newDefs: Record<string, any> = { ...get().definitions };
    defs.forEach(({ language, term, definition }) => {
      // Normalize term to lowercase for consistent storage
      const normalizedTerm = term.toLowerCase().trim();
      newDefs[`${language}:${normalizedTerm}`] = definition;
    });
    set({ definitions: newDefs });
  },
  getDefinition: (language, term) => {
    // Normalize term to lowercase for consistent lookup
    const normalizedTerm = term.toLowerCase().trim();
    return get().definitions[`${language}:${normalizedTerm}`];
  },
  clearDefinitions: () => set({ definitions: {} }),
})); 