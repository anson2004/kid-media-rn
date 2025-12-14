/**
 * TypeScript type definitions for the image editor feature
 */

/**
 * Represents a single drawing path on the canvas
 */
export interface DrawingPath {
  /** Unique identifier for the path */
  id: string;
  /** Array of coordinate points making up the path */
  points: Point[];
  /** Hex color code for the path */
  color: string;
  /** Stroke width in pixels */
  width: number;
}

/**
 * Represents a 2D point coordinate
 */
export interface Point {
  x: number;
  y: number;
}

/**
 * Editor state interface for Zustand store
 */
export interface EditorState {
  // Image state
  selectedImageUri: string | null;
  setSelectedImageUri: (uri: string | null) => void;

  // Drawing state
  paths: DrawingPath[];
  currentPath: DrawingPath | null;
  startPath: (point: Point) => void;
  addPointToPath: (point: Point) => void;
  endPath: () => void;
  addPath: (path: DrawingPath) => void;
  clearPaths: () => void;
  undoLastPath: () => void;

  // Drawing tool state
  selectedColor: string;
  setSelectedColor: (color: string) => void;
  brushSize: number;
  setBrushSize: (size: number) => void;

  // UI state
  isDrawing: boolean;
  setIsDrawing: (drawing: boolean) => void;
  isSaving: boolean;
  setIsSaving: (saving: boolean) => void;

  // Computed properties
  canSave: () => boolean;
  canUndo: () => boolean;

  // Reset function
  reset: () => void;
}

/**
 * Image picker result type
 */
export interface ImagePickerResult {
  uri: string;
  width: number;
  height: number;
}

/**
 * Permission status type
 */
export type PermissionStatus = 'granted' | 'denied' | 'undetermined';
