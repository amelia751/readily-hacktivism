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
      newDefs[`${language}:${term}`] = definition;
    });
    set({ definitions: newDefs });
  },
  getDefinition: (language, term) => {
    return get().definitions[`${language}:${term}`];
  },
  clearDefinitions: () => set({ definitions: {} }),
})); 