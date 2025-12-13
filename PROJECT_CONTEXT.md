# KidMedia - Project Context

## Project Overview

**KidMedia** is a React Native mobile application built with Expo that allows users to:
1. Upload or capture images
2. Paint/draw on images using touch gestures
3. Choose colors from a color palette
4. Save edited images to their device's photo library

This document provides comprehensive context for implementing the image editing features.

---

## Current Project State

### Technology Stack

- **Framework**: Expo SDK 54
- **React**: 19.1.0
- **React Native**: 0.81.5
- **Navigation**: expo-router (v6.0.19) with file-based routing
- **TypeScript**: 5.9.2 with strict mode
- **New Architecture**: Enabled (`newArchEnabled: true`)
- **React Compiler**: Experimental (enabled)

### Project Structure

```
kidmedia/
├── app/                        # File-based routing
│   ├── _layout.tsx            # Root layout with theme provider
│   ├── modal.tsx              # Example modal screen
│   └── (tabs)/                # Tab navigation group
│       ├── _layout.tsx        # Tab layout configuration
│       ├── index.tsx          # Home screen
│       └── explore.tsx        # Explore screen
├── components/                # Reusable UI components
│   ├── themed-view.tsx       # Theme-aware View component
│   ├── themed-text.tsx       # Theme-aware Text component
│   ├── parallax-scroll-view.tsx
│   ├── hello-wave.tsx
│   ├── haptic-tab.tsx        # Tab with haptic feedback
│   ├── external-link.tsx
│   └── ui/
│       ├── icon-symbol.tsx
│       ├── icon-symbol.ios.tsx
│       └── collapsible.tsx
├── constants/
│   └── theme.ts              # Colors and Fonts for light/dark mode
├── hooks/
│   ├── use-color-scheme.ts   # Color scheme hook
│   ├── use-color-scheme.web.ts
│   └── use-theme-color.ts
├── assets/                    # Images, fonts, icons
├── app.json                  # Expo configuration
├── package.json
├── tsconfig.json
└── CLAUDE.md                 # Development instructions

```

### Existing Features

#### Navigation
- **Tab Navigation**: Currently has 2 tabs (Home, Explore)
- **Stack Navigation**: Root level stack for modals
- **Typed Routes**: Type-safe navigation with expo-router

#### Theming
- **Light/Dark Mode**: Full support with `useColorScheme()` hook
- **Theme Colors**: Defined in `constants/theme.ts`
  - Light: `#0a7ea4` tint, `#fff` background
  - Dark: `#fff` tint, `#151718` background
- **Themed Components**: `ThemedView`, `ThemedText` with automatic color adaptation

#### UI Components
- **HapticTab**: Tab button with haptic feedback (uses `expo-haptics`)
- **IconSymbol**: Icon component with iOS SF Symbols support
- **ParallaxScrollView**: Scrolling with parallax effect
- **Collapsible**: Expandable/collapsible sections

#### Already Installed Dependencies (Useful for Image Editing)
- ✅ `expo-image` (3.0.11) - High-performance image component
- ✅ `react-native-gesture-handler` (2.28.0) - Touch gesture support
- ✅ `react-native-reanimated` (4.1.1) - Animation library
- ✅ `expo-haptics` (15.0.8) - Haptic feedback
- ✅ `@expo/vector-icons` (15.0.3) - Icon library

---

## Image Editing Feature - Implementation Plan

### Goals

1. **Image Selection**
   - Pick images from photo library
   - Take photos with camera
   - Display selected image on canvas

2. **Drawing/Painting**
   - Touch-based drawing on images
   - Hardware-accelerated canvas rendering
   - Real-time drawing feedback

3. **Color Selection**
   - Color palette with predefined colors
   - Visual indicator for selected color
   - Easy color switching

4. **Save Functionality**
   - Capture canvas as image
   - Save to device photo library
   - Handle permissions gracefully

### Required New Dependencies

```bash
npx expo install expo-image-picker @shopify/react-native-skia expo-media-library expo-file-system react-native-view-shot reanimated-color-picker
npm install zustand
```

| Package | Version | Purpose |
|---------|---------|---------|
| `expo-image-picker` | ^16.0.3 | Image selection and camera access |
| `@shopify/react-native-skia` | ^1.5.8 | High-performance 2D drawing canvas |
| `expo-media-library` | ^17.0.5 | Save images to photo library |
| `expo-file-system` | ^18.0.11 | File management and temp storage |
| `react-native-view-shot` | ^4.1.0 | Capture canvas as image |
| `reanimated-color-picker` | ^3.1.1 | Color picker UI component |
| `zustand` | ^5.0.2 | Lightweight state management (~1KB) |

### Permissions Configuration

Add to `app.json`:

```json
{
  "expo": {
    "plugins": [
      [
        "expo-image-picker",
        {
          "photosPermission": "The app needs access to your photos to let you choose images to edit.",
          "cameraPermission": "The app needs access to your camera to let you take photos to edit."
        }
      ],
      [
        "expo-media-library",
        {
          "photosPermission": "The app needs access to save your edited images.",
          "savePhotosPermission": "The app needs permission to save edited images to your photo library."
        }
      ]
    ]
  }
}
```

---

## Architecture Design

### New File Structure

```
app/
  (tabs)/
    editor.tsx              # NEW: Main editor screen

components/
  editor/                   # NEW: Editor components folder
    drawing-canvas.tsx      # Canvas with Skia drawing
    color-palette.tsx       # Color selection UI
    toolbar.tsx             # Action buttons (save, clear, undo)

hooks/
  use-image-picker.ts       # NEW: Image picker with permissions
  use-media-library.ts      # NEW: Save to library functionality

store/                      # NEW: Zustand stores
  editor-store.ts           # Editor state (image, color, drawing paths, etc.)

utils/
  image-processor.ts        # NEW: Image processing utilities

types/
  editor.types.ts           # NEW: TypeScript types for editor
```

### Component Hierarchy

```
EditorScreen (app/(tabs)/editor.tsx)
├── Header (Save, Clear buttons)
├── DrawingCanvas (components/editor/drawing-canvas.tsx)
│   ├── Background Image Layer (selected photo)
│   ├── Skia Drawing Layer (touch painting)
│   └── Gesture Handler (touch events)
├── ColorPalette (components/editor/color-palette.tsx)
│   ├── Color Grid/Scrollable
│   └── Selected Color Indicator
└── Upload Buttons (camera/library access)
```

### State Management Strategy

**Using Zustand** for centralized, scalable state management.

#### Editor Store Structure (`store/editor-store.ts`)

```typescript
import { create } from 'zustand';

// Drawing Path Type
interface DrawingPath {
  id: string;
  points: { x: number; y: number }[];
  color: string;
  width: number;
}

// Editor State Interface
interface EditorState {
  // Image state
  selectedImageUri: string | null;
  setSelectedImageUri: (uri: string | null) => void;

  // Drawing state
  paths: DrawingPath[];
  currentPath: DrawingPath | null;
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

  // Reset function (for new image or clear all)
  reset: () => void;
}

// Create the store
export const useEditorStore = create<EditorState>((set, get) => ({
  // Initial state
  selectedImageUri: null,
  paths: [],
  currentPath: null,
  selectedColor: '#000000',
  brushSize: 5,
  isDrawing: false,
  isSaving: false,

  // Actions
  setSelectedImageUri: (uri) => set({ selectedImageUri: uri }),

  addPath: (path) => set((state) => ({
    paths: [...state.paths, path]
  })),

  clearPaths: () => set({ paths: [], currentPath: null }),

  undoLastPath: () => set((state) => ({
    paths: state.paths.slice(0, -1)
  })),

  setSelectedColor: (color) => set({ selectedColor: color }),
  setBrushSize: (size) => set({ brushSize: size }),
  setIsDrawing: (drawing) => set({ isDrawing: drawing }),
  setIsSaving: (saving) => set({ isSaving: saving }),

  canSave: () => {
    const state = get();
    return state.selectedImageUri !== null && state.paths.length > 0;
  },

  canUndo: () => get().paths.length > 0,

  reset: () => set({
    selectedImageUri: null,
    paths: [],
    currentPath: null,
    selectedColor: '#000000',
    brushSize: 5,
    isDrawing: false,
    isSaving: false,
  }),
}));
```

#### Benefits of Zustand for This Project

1. **Scalability**: Easy to add new features (layers, filters, text tool, etc.)
2. **Performance**: Only re-renders components that use changed state
3. **Simplicity**: No providers, no boilerplate, straightforward API
4. **DevTools**: Optional Redux DevTools integration for debugging
5. **Persistence**: Easy to add state persistence with middleware
6. **TypeScript**: Excellent type inference and safety

---

## Implementation Phases

### Phase 1: Setup & Dependencies (20 mins)
- [ ] Install all required npm packages (including Zustand)
- [ ] Update `app.json` with permissions
- [ ] Create folder structure (`components/editor/`, `hooks/`, `store/`, `utils/`, `types/`)
- [ ] Create `store/editor-store.ts` with Zustand store
- [ ] Create `types/editor.types.ts` with TypeScript interfaces
- [ ] Run `npx expo prebuild` to update native config

### Phase 2: Image Picker Hook (20 mins)
- [ ] Create `hooks/use-image-picker.ts`
- [ ] Implement permission request functions
- [ ] Add camera launch functionality
- [ ] Add photo library picker functionality
- [ ] Handle permission denials gracefully

### Phase 3: Editor Screen & Navigation (20 mins)
- [ ] Create `app/(tabs)/editor.tsx`
- [ ] Add Editor tab to `app/(tabs)/_layout.tsx`
- [ ] Add "Upload" and "Camera" buttons
- [ ] Display selected image preview
- [ ] Integrate with theme system

### Phase 4: Drawing Canvas with Skia (45 mins)
- [ ] Create `components/editor/drawing-canvas.tsx`
- [ ] Set up Skia Canvas with image background
- [ ] Implement touch gesture handlers
- [ ] Connect to Zustand store for path management
- [ ] Create drawing path rendering
- [ ] Optimize for performance (60fps)

### Phase 5: Color Palette (25 mins)
- [ ] Create `components/editor/color-palette.tsx`
- [ ] Design color grid UI (8-12 colors)
- [ ] Add selected color indicator
- [ ] Connect to Zustand store (`setSelectedColor`)
- [ ] Style with theme colors

### Phase 6: Save Functionality (30 mins)
- [ ] Create `hooks/use-media-library.ts`
- [ ] Implement canvas screenshot capture
- [ ] Add media library save function
- [ ] Request save permissions
- [ ] Show success/error alerts

### Phase 7: Toolbar & Actions (20 mins)
- [ ] Create `components/editor/toolbar.tsx`
- [ ] Add Save button with loading state (use `isSaving` from store)
- [ ] Add Clear canvas button (use `clearPaths` action)
- [ ] Add Undo button (use `undoLastPath` action)
- [ ] Connect to Zustand store actions
- [ ] Add haptic feedback to actions

### Phase 8: Polish & Testing (30 mins)
- [ ] Test on iOS simulator/device
- [ ] Test on Android emulator/device
- [ ] Verify permissions on both platforms
- [ ] Test light/dark mode theming
- [ ] Add loading indicators
- [ ] Improve error messages
- [ ] Test with various image sizes
- [ ] Memory leak testing

**Total Estimated Time**: ~3.5 hours

---

## Zustand Usage Examples

### In Components

```typescript
// components/editor/drawing-canvas.tsx
import { useEditorStore } from '@/store/editor-store';

export function DrawingCanvas() {
  // Select only the state you need (prevents unnecessary re-renders)
  const selectedImageUri = useEditorStore(state => state.selectedImageUri);
  const paths = useEditorStore(state => state.paths);
  const selectedColor = useEditorStore(state => state.selectedColor);
  const brushSize = useEditorStore(state => state.brushSize);
  const addPath = useEditorStore(state => state.addPath);

  // Or destructure multiple values
  const { isDrawing, setIsDrawing } = useEditorStore();

  // Your component logic...
}
```

```typescript
// components/editor/color-palette.tsx
import { useEditorStore } from '@/store/editor-store';

export function ColorPalette() {
  const selectedColor = useEditorStore(state => state.selectedColor);
  const setSelectedColor = useEditorStore(state => state.setSelectedColor);

  return (
    <View>
      {COLORS.map(color => (
        <Pressable
          key={color}
          onPress={() => setSelectedColor(color)}
          style={{
            backgroundColor: color,
            borderWidth: selectedColor === color ? 3 : 0
          }}
        />
      ))}
    </View>
  );
}
```

```typescript
// app/(tabs)/editor.tsx
import { useEditorStore } from '@/store/editor-store';

export default function EditorScreen() {
  const {
    selectedImageUri,
    setSelectedImageUri,
    reset,
    canSave
  } = useEditorStore();

  const handleNewImage = () => {
    reset(); // Clear all state for new image
  };

  const handleSave = () => {
    if (canSave()) {
      // Save logic...
    }
  };

  // Your screen logic...
}
```

### Advanced: Persist State (Optional)

If you want to save the user's work between app sessions:

```typescript
// store/editor-store.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useEditorStore = create(
  persist<EditorState>(
    (set, get) => ({
      // ... your state and actions
    }),
    {
      name: 'editor-storage',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist specific fields
      partialize: (state) => ({
        selectedColor: state.selectedColor,
        brushSize: state.brushSize,
      }),
    }
  )
);
```

### Future Extensions Made Easy

With Zustand, adding new features is straightforward:

```typescript
// Adding layers support (future feature)
interface EditorState {
  // ... existing state
  layers: Layer[];
  activeLayerId: string | null;
  addLayer: () => void;
  deleteLayer: (id: string) => void;
  setActiveLayer: (id: string) => void;
}

// Adding filters (future feature)
interface EditorState {
  // ... existing state
  filters: {
    brightness: number;
    contrast: number;
    saturation: number;
  };
  applyFilter: (filter: keyof Filters, value: number) => void;
}

// Adding text tool (future feature)
interface EditorState {
  // ... existing state
  textElements: TextElement[];
  addTextElement: (text: string, position: Point) => void;
  updateTextElement: (id: string, updates: Partial<TextElement>) => void;
}
```

---

## Technical Considerations

### Performance Optimization

1. **Canvas Rendering**
   - Use Skia for hardware-accelerated drawing (60fps)
   - Batch path updates to reduce re-renders
   - Use `useMemo` for expensive calculations
   - Implement path simplification for large drawings

2. **Image Handling**
   - Compress large images before loading
   - Use appropriate image resolution for canvas
   - Clean up temporary files after use
   - Monitor memory usage

3. **State Management**
   - Keep drawing paths in optimized data structure
   - Avoid unnecessary component re-renders
   - Use React.memo for expensive components
   - Debounce rapid touch events if needed

### Platform Differences

| Feature | iOS | Android | Notes |
|---------|-----|---------|-------|
| Camera | ✅ Works well | ✅ Works well | Requires permissions |
| Photo Library | ✅ Works well | ✅ Works well | Different UI patterns |
| Save to Library | ✅ Native dialog | ✅ Native dialog | Android 10+ uses scoped storage |
| Haptic Feedback | ✅ Rich haptics | ⚠️ Limited | iOS has more haptic options |
| SF Symbols | ✅ Native | ❌ Fallback | Use icon alternatives for Android |

### Error Handling

```typescript
// Common errors to handle:
- Permission denied (camera/photos)
- Image too large
- Storage full
- File system errors
- Canvas capture failed
- Network timeout (if using remote images)
```

### Memory Management

```typescript
// Best practices:
- Dispose of Skia resources when unmounting
- Clear temporary files after saving
- Limit drawing path history size
- Compress images before saving
- Use Image.prefetch() for better loading
```

---

## User Experience Flow

### Detailed UX Journey

1. **App Launch**
   - User sees tab navigation with new "Editor" tab
   - Taps on Editor tab

2. **Editor Screen (Empty State)**
   - Displays placeholder or instructions
   - Shows two prominent buttons:
     - "Choose from Library" 📚
     - "Take Photo" 📷

3. **Image Selection**
   - User taps "Choose from Library"
   - Permission request if first time (graceful messaging)
   - Native photo picker opens
   - User selects image
   - Image loads on canvas with loading indicator

4. **Drawing Interface**
   - Image displayed full screen (or fitted)
   - Color palette visible at bottom
   - Toolbar at top with Save/Clear buttons
   - User can immediately start drawing

5. **Color Selection**
   - User taps color from palette
   - Visual feedback (border/checkmark)
   - Color applies to drawing brush immediately

6. **Drawing/Painting**
   - User draws with finger/stylus
   - Smooth, responsive lines
   - Real-time rendering (no lag)
   - Haptic feedback on touch start (optional)

7. **Saving**
   - User taps "Save" button
   - Loading indicator appears
   - Permission request if needed
   - Success message with option to view in Photos
   - Canvas remains editable for more changes

8. **Error States**
   - Permission denied: Friendly message with Settings link
   - Storage full: Alert with cleanup suggestions
   - Save failed: Retry option

---

## Design System Integration

### Colors (from theme.ts)

```typescript
// Use existing theme colors for consistency

// Light Mode
background: '#fff'
text: '#11181C'
tint: '#0a7ea4'
icon: '#687076'

// Dark Mode
background: '#151718'
text: '#ECEDEE'
tint: '#fff'
icon: '#9BA1A6'

// Editor-specific colors (to be added)
canvas: {
  light: '#f5f5f5',
  dark: '#1a1a1a'
}
```

### Drawing Colors Palette

```typescript
// Predefined colors for painting
const DRAWING_COLORS = [
  '#000000', // Black
  '#FFFFFF', // White
  '#FF0000', // Red
  '#00FF00', // Green
  '#0000FF', // Blue
  '#FFFF00', // Yellow
  '#FF00FF', // Magenta
  '#00FFFF', // Cyan
  '#FFA500', // Orange
  '#800080', // Purple
  '#FFC0CB', // Pink
  '#A52A2A', // Brown
];
```

### Typography

Use existing `Fonts` from `theme.ts`:
- Buttons: `Fonts.sans`, bold, 16px
- Instructions: `Fonts.sans`, regular, 14px
- Error messages: `Fonts.sans`, regular, 12px

---

## Testing Strategy

### Unit Tests (Optional, but recommended)

```typescript
// Test cases to consider:
- useImagePicker: permission handling
- useDrawing: path state management
- useMediaLibrary: save functionality
- ColorPalette: color selection
- DrawingCanvas: touch event handling
```

### Manual Testing Checklist

#### Image Selection
- [ ] Open photo library picker
- [ ] Select an image successfully
- [ ] Open camera
- [ ] Take a photo successfully
- [ ] Handle permission denial
- [ ] Cancel picker without selecting

#### Drawing
- [ ] Draw continuous lines
- [ ] Draw with different colors
- [ ] Drawing is smooth (60fps)
- [ ] Drawing persists during color change
- [ ] Touch gestures work accurately

#### Color Palette
- [ ] All colors are visible
- [ ] Selected color is highlighted
- [ ] Color changes affect brush immediately
- [ ] Palette works in light/dark mode

#### Saving
- [ ] Save image successfully
- [ ] Image appears in Photos app
- [ ] Handle save permission denial
- [ ] Show loading state during save
- [ ] Show success message

#### Cross-Platform
- [ ] All features work on iOS
- [ ] All features work on Android
- [ ] UI looks good on different screen sizes
- [ ] Dark mode works correctly
- [ ] Light mode works correctly

#### Edge Cases
- [ ] Very large images (10MB+)
- [ ] Very small images (100x100px)
- [ ] Rapid drawing (stress test)
- [ ] Drawing with no image selected (should disable)
- [ ] Low storage scenarios
- [ ] App backgrounding during draw
- [ ] Rotation handling (if enabled)

---

## Code Style & Conventions

### File Naming
- Components: `kebab-case.tsx` (e.g., `drawing-canvas.tsx`)
- Hooks: `use-<name>.ts` (e.g., `use-image-picker.ts`)
- Utils: `kebab-case.ts` (e.g., `image-processor.ts`)
- Types: `<name>.types.ts` (e.g., `editor.types.ts`)

### Import Order
```typescript
// 1. React/React Native
import React, { useState, useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';

// 2. Third-party libraries
import { Canvas, Path } from '@shopify/react-native-skia';
import * as ImagePicker from 'expo-image-picker';

// 3. Aliased imports (@/)
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

// 4. Relative imports
import { ColorPalette } from './color-palette';
import { DrawingCanvas } from './drawing-canvas';
```

### Component Structure
```typescript
// 1. Types/Interfaces
interface DrawingCanvasProps {
  imageUri: string;
  selectedColor: string;
  onSave: () => void;
}

// 2. Component
export function DrawingCanvas({ imageUri, selectedColor, onSave }: DrawingCanvasProps) {
  // 3. Hooks
  const colorScheme = useColorScheme();
  const [paths, setPaths] = useState<Path[]>([]);

  // 4. Handlers
  const handleTouchStart = (event: GestureEvent) => {
    // ...
  };

  // 5. Effects
  useEffect(() => {
    // ...
  }, []);

  // 6. Render
  return (
    <View>
      {/* ... */}
    </View>
  );
}
```

### TypeScript Guidelines
- Use strict mode (already enabled)
- Avoid `any` types
- Prefer interfaces over types for objects
- Use proper return types for functions
- Leverage typed routes from expo-router

---

## Common Pitfalls & Solutions

### Issue 1: Skia Canvas Not Rendering
**Problem**: Canvas appears blank or frozen
**Solution**: Ensure Skia is properly initialized and paths are valid

```typescript
// Check that paths array is properly structured
const paths = useMemo(() =>
  drawingPaths.map(p => ({
    path: Skia.Path.Make().lineTo(p.x, p.y),
    color: p.color,
    width: p.width
  }))
, [drawingPaths]);
```

### Issue 2: Permission Issues on Android 13+
**Problem**: Can't save images on Android 13+
**Solution**: Use proper scoped storage permissions

```typescript
// Check for granular permissions on Android 13+
if (Platform.OS === 'android' && Platform.Version >= 33) {
  await MediaLibrary.requestPermissionsAsync(true);
}
```

### Issue 3: Image Too Large for Canvas
**Problem**: App crashes with large images
**Solution**: Resize images before loading

```typescript
const resizeImage = async (uri: string, maxWidth: number = 2048) => {
  const manipResult = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: maxWidth } }],
    { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
  );
  return manipResult.uri;
};
```

### Issue 4: Drawing Lag on Lower-End Devices
**Problem**: Drawing feels sluggish
**Solution**: Optimize path rendering and reduce point density

```typescript
// Simplify path points
const simplifyPath = (points: Point[], tolerance: number = 2) => {
  // Use Douglas-Peucker algorithm or similar
  return simplifiedPoints;
};
```

---

## Resources & References

### Documentation
- [Expo Image Picker](https://docs.expo.dev/versions/latest/sdk/imagepicker/)
- [React Native Skia](https://shopify.github.io/react-native-skia/)
- [Expo Media Library](https://docs.expo.dev/versions/latest/sdk/media-library/)
- [Expo File System](https://docs.expo.dev/versions/latest/sdk/filesystem/)
- [expo-router](https://docs.expo.dev/router/introduction/)

### Similar Projects
- Drawing apps: Procreate Pocket, Adobe Fresco
- Reference implementations: react-native-canvas, react-native-signature-canvas

### Community
- [Expo Discord](https://chat.expo.dev/)
- [React Native Skia Discord](https://discord.gg/shopify-developers)

---

## Next Steps

After reviewing this context document, the implementation should proceed in this order:

1. ✅ **Review and understand** this document
2. ⏭️ **Install dependencies** (Phase 1)
3. ⏭️ **Create folder structure**
4. ⏭️ **Implement image picker hook** (Phase 2)
5. ⏭️ **Build editor screen** (Phase 3)
6. ⏭️ **Implement drawing canvas** (Phase 4)
7. ⏭️ **Add color palette** (Phase 5)
8. ⏭️ **Add save functionality** (Phase 6)
9. ⏭️ **Polish and test** (Phases 7-8)

---

**Last Updated**: 2025-12-13
**Document Version**: 1.0
**Project Status**: 🟡 Planning Phase
