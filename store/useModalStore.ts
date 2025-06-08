import { create } from 'zustand';

type ModalState = {
  showAddCourse: boolean;
  setShowAddCourse: (show: boolean) => void;
};

export const useModalStore = create<ModalState>((set) => ({
  showAddCourse: false,
  setShowAddCourse: (show) => set({ showAddCourse: show }),
})); 