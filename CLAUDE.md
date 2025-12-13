# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build and Development Commands

```bash
npm install          # Install dependencies
npx expo start       # Start the development server (press 'a' for Android, 'i' for iOS, 'w' for web)
npm run android      # Start on Android emulator
npm run ios          # Start on iOS simulator
npm run web          # Start web version
npm run lint         # Run ESLint (expo lint)
```

## Architecture

This is an Expo React Native app using file-based routing via `expo-router`.

### Project Structure

- **app/**: File-based routing screens
  - `_layout.tsx`: Root layout with theme provider and Stack navigator
  - `(tabs)/`: Tab navigator group containing `index.tsx` (Home) and `explore.tsx`
  - `modal.tsx`: Modal screen example
- **components/**: Reusable UI components with platform-specific variants (`.ios.tsx` suffix)
- **constants/theme.ts**: Color palette (`Colors`) and font definitions (`Fonts`) for light/dark themes
- **hooks/**: Custom hooks including platform-specific color scheme hooks (`.web.ts` suffix)

### Key Patterns

- **Path alias**: `@/*` maps to project root (e.g., `import { Colors } from '@/constants/theme'`)
- **Platform-specific files**: Use `.ios.tsx`, `.android.tsx`, or `.web.ts` suffixes for platform variants
- **Theming**: `useColorScheme()` hook + `Colors` object from theme.ts for dark/light mode support
- **Navigation**: expo-router with Stack (root) and Tabs navigators; `unstable_settings.anchor` defines initial route

### Configuration

- **TypeScript**: Strict mode enabled, extends expo/tsconfig.base
- **New Architecture**: React Native new arch enabled (`newArchEnabled: true`)
- **React Compiler**: Experimental React Compiler enabled
- **Typed Routes**: expo-router typed routes enabled for type-safe navigation

## Image Editing Feature

This app provides image editing capabilities allowing users to upload, paint on, and save images to their device.

### Feature Requirements

1. **Upload Image**: Users can select images from their photo library or take new photos with the camera
2. **Paint on Image**: Users can draw/paint on the selected image using touch gestures
3. **Color Selection**: Users can choose from a color palette to paint with different colors
4. **Save to Device**: Users can save the edited image to their device's photo library/media gallery

### User Flow

```
1. User opens Editor tab
2. User taps "Upload Image" or "Take Photo"
3. Image picker opens (camera roll or camera)
4. Selected image displays on canvas
5. User selects color from color palette
6. User paints on image using touch gestures
7. User taps "Save" button
8. Edited image saves to device photo library
9. Success message displays
```

### Required Dependencies

The following packages are required for the image editing functionality:

- **expo-image-picker** (^16.0.3): Select images from library or take photos with camera
- **@shopify/react-native-skia** (^1.5.8): High-performance 2D drawing canvas with hardware acceleration
- **expo-media-library** (^17.0.5): Save images to device photo library with proper permissions
- **expo-file-system** (^18.0.11): File management for temporary image storage
- **react-native-view-shot** (^4.1.0): Capture canvas view as image file
- **reanimated-color-picker** (^3.1.1): Color picker UI component
- **zustand** (^5.0.2): Lightweight state management library (~1KB)

Install with:
```bash
npx expo install expo-image-picker @shopify/react-native-skia expo-media-library expo-file-system react-native-view-shot reanimated-color-picker
npm install zustand
```

### Permissions Required

The app requires the following permissions (automatically configured via Expo):

- **iOS**:
  - `NSPhotoLibraryUsageDescription` - Access photo library
  - `NSCameraUsageDescription` - Take photos
  - `NSPhotoLibraryAddUsageDescription` - Save photos to library

- **Android**:
  - `CAMERA` - Take photos
  - `READ_EXTERNAL_STORAGE` - Read photos from storage
  - `WRITE_EXTERNAL_STORAGE` - Save photos to storage (Android < 10)
  - `READ_MEDIA_IMAGES` - Read media images (Android 13+)

### Implementation Architecture

#### New File Structure

```
app/
  (tabs)/
    editor.tsx              # NEW: Main editor screen with image picker
components/
  editor/                   # NEW: Editor-specific components
    drawing-canvas.tsx      # Canvas with Skia drawing layer
    color-palette.tsx       # Color selection component
    toolbar.tsx             # Drawing tools and controls
hooks/
  use-image-picker.ts       # NEW: Image picker hook with permissions
  use-media-library.ts      # NEW: Save to library hook
store/
  editor-store.ts           # NEW: Zustand store for editor state
utils/
  image-processor.ts        # NEW: Image processing utilities
types/
  editor.types.ts           # NEW: TypeScript interfaces
```

#### Key Components

**DrawingCanvas** (`components/editor/drawing-canvas.tsx`):
- Uses `@shopify/react-native-skia` for hardware-accelerated drawing
- Displays selected image as background layer
- Implements touch gesture handling for painting
- Maintains drawing paths state
- Supports variable brush colors

**ColorPalette** (`components/editor/color-palette.tsx`):
- Grid or horizontal scrollable color picker
- Pre-defined color options (red, blue, green, yellow, black, white, etc.)
- Selected color indicator
- Positioned as bottom toolbar

**Editor Screen** (`app/(tabs)/editor.tsx`):
- "Upload Image" and "Take Photo" buttons
- Integrates DrawingCanvas and ColorPalette
- "Save" and "Clear" action buttons
- Loading states and error handling
- Themed UI matching app design

#### State Management

This app uses **Zustand** for state management:
- **Editor Store** (`store/editor-store.ts`): Centralized state for image URI, drawing paths, colors, brush settings, and UI state
- **Performance**: Components subscribe to only the state they need, preventing unnecessary re-renders
- **Scalability**: Easy to extend with new features (layers, filters, text tools, etc.)
- **No Providers**: Direct store access without context providers
- See `PROJECT_CONTEXT.md` for complete Zustand implementation examples

#### Technical Considerations

1. **Performance**: Skia provides hardware-accelerated drawing for smooth 60fps performance
2. **Memory**: Large images may need compression before loading
3. **Permissions**: Graceful fallback if permissions denied
4. **Platform Differences**: Test camera/library behavior on iOS and Android
5. **File Cleanup**: Remove temporary files after saving
6. **Error Handling**: Handle permission denials, failed saves, out of storage

### Implementation Phases

**Status Legend**: ⏱️ Not Started | ⏳ In Progress | ✅ Done

#### Phase 1: Setup & Dependencies ⏱️ (Est. 20 mins)
- [ ] Install all dependencies (Zustand, Skia, Image Picker, Media Library, File System, View Shot)
- [ ] Update app.json with camera and photo library permissions
- [ ] Create folder structure (components/editor/, hooks/, store/, utils/, types/)
- [ ] Create types/editor.types.ts with TypeScript interfaces
- [ ] Create store/editor-store.ts with Zustand store implementation

#### Phase 2: Image Picker Hook ⏱️ (Est. 20 mins)
- [ ] Create hooks/use-image-picker.ts with permission handling
- [ ] Implement camera launch functionality
- [ ] Implement photo library picker functionality
- [ ] Add permission request logic with user-friendly messages
- [ ] Handle permission denials gracefully

#### Phase 3: Editor Screen & Navigation ⏱️ (Est. 20 mins)
- [ ] Create app/(tabs)/editor.tsx screen
- [ ] Update app/(tabs)/_layout.tsx to add Editor tab
- [ ] Add "Upload Image" and "Take Photo" buttons
- [ ] Display selected image preview
- [ ] Integrate with existing theme system (light/dark mode)

#### Phase 4: Drawing Canvas with Skia ⏱️ (Est. 45 mins)
- [ ] Create components/editor/drawing-canvas.tsx
- [ ] Set up Skia Canvas with image background layer
- [ ] Implement touch gesture handlers for drawing
- [ ] Connect to Zustand store for path management
- [ ] Render drawing paths with proper colors and stroke width
- [ ] Optimize for 60fps performance

#### Phase 5: Color Palette ⏱️ (Est. 25 mins)
- [ ] Create components/editor/color-palette.tsx
- [ ] Design color grid UI with 8-12 predefined colors
- [ ] Add selected color indicator (border/checkmark)
- [ ] Connect to Zustand store (setSelectedColor action)
- [ ] Style with theme colors for light/dark mode support

#### Phase 6: Save Functionality ⏱️ (Est. 30 mins)
- [ ] Create hooks/use-media-library.ts for saving images
- [ ] Implement canvas screenshot capture using react-native-view-shot
- [ ] Add media library save function with permission requests
- [ ] Show success/error alerts after save attempt
- [ ] Clean up temporary files after saving

#### Phase 7: Toolbar & Actions ⏱️ (Est. 20 mins)
- [ ] Create components/editor/toolbar.tsx
- [ ] Add Save button with loading state (use isSaving from store)
- [ ] Add Clear canvas button (use clearPaths action)
- [ ] Add Undo button (use undoLastPath action)
- [ ] Connect all buttons to Zustand store actions
- [ ] Add haptic feedback to button interactions

#### Phase 8: Testing & Polish ⏱️ (Est. 30 mins)
- [ ] Test image picker on iOS and Android
- [ ] Test drawing performance and smoothness
- [ ] Test save to photo library functionality
- [ ] Verify all permissions work correctly on both platforms
- [ ] Test light and dark mode theming
- [ ] Add loading indicators for async operations
- [ ] Test with various image sizes
- [ ] Polish UI and improve error messages

**Total Estimated Time**: ~3.5 hours

### Testing Checklist

- [ ] Image picker opens on both iOS and Android
- [ ] Camera functionality works correctly
- [ ] Permissions are requested and handled gracefully
- [ ] Drawing is smooth without lag
- [ ] Color selection updates brush color
- [ ] Saved images appear in device photo library
- [ ] App works in both light and dark mode
- [ ] Error messages display for permission denials
- [ ] Memory usage is acceptable for large images
- [ ] UI is responsive on different screen sizes
