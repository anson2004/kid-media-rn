/**
 * Zustand store for image editor state management
 * Provides centralized state for image selection, drawing paths, colors, and UI state
 */

import { create } from 'zustand';
import type { EditorState, DrawingPath } from '@/types/editor.types';

/**
 * Editor store with all state and actions for the image editor feature
 */
export const useEditorStore = create<EditorState>((set, get) => ({
  // ========== Initial State ==========
  selectedImageUri: null,
  paths: [],
  currentPath: null,
  selectedColor: '#000000',
  brushSize: 5,
  isDrawing: false,
  isSaving: false,

  // ========== Image Actions ==========
  setSelectedImageUri: (uri: string | null) => {
    set({ selectedImageUri: uri });
  },

  // ========== Drawing Path Actions ==========
  addPath: (path: DrawingPath) => {
    set((state) => ({
      paths: [...state.paths, path],
    }));
  },

  clearPaths: () => {
    set({ paths: [], currentPath: null });
  },

  undoLastPath: () => {
    set((state) => ({
      paths: state.paths.slice(0, -1),
    }));
  },

  // ========== Drawing Tool Actions ==========
  setSelectedColor: (color: string) => {
    set({ selectedColor: color });
  },

  setBrushSize: (size: number) => {
    set({ brushSize: size });
  },

  // ========== UI State Actions ==========
  setIsDrawing: (drawing: boolean) => {
    set({ isDrawing: drawing });
  },

  setIsSaving: (saving: boolean) => {
    set({ isSaving: saving });
  },

  // ========== Computed Properties ==========
  canSave: () => {
    const state = get();
    return state.selectedImageUri !== null && state.paths.length > 0;
  },

  canUndo: () => {
    return get().paths.length > 0;
  },

  // ========== Reset Action ==========
  reset: () => {
    set({
      selectedImageUri: null,
      paths: [],
      currentPath: null,
      selectedColor: '#000000',
      brushSize: 5,
      isDrawing: false,
      isSaving: false,
    });
  },
}));
