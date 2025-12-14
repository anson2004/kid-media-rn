/**
 * Zustand store for image editor state management
 * Provides centralized state for image selection, drawing paths, colors, and UI state
 */

import { create } from 'zustand';
import type { EditorState, DrawingPath, Point } from '@/types/editor.types';

/**
 * Generate unique ID for paths
 */
const generatePathId = () => `path_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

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
  startPath: (point: Point) => {
    const state = get();
    const newPath: DrawingPath = {
      id: generatePathId(),
      points: [point],
      color: state.selectedColor,
      width: state.brushSize,
    };
    set({ currentPath: newPath, isDrawing: true });
  },

  addPointToPath: (point: Point) => {
    set((state) => {
      if (!state.currentPath) return state;
      return {
        currentPath: {
          ...state.currentPath,
          points: [...state.currentPath.points, point],
        },
      };
    });
  },

  endPath: () => {
    const state = get();
    if (state.currentPath && state.currentPath.points.length > 1) {
      set((s) => ({
        paths: [...s.paths, s.currentPath!],
        currentPath: null,
        isDrawing: false,
      }));
    } else {
      set({ currentPath: null, isDrawing: false });
    }
  },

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
