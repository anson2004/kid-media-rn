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
  - `(tabs)/`: Tab navigator group
    - `_layout.tsx`: Bottom tab navigator configuration
    - `index.tsx`: Home screen with app introduction
    - `explore.tsx`: Explore screen (placeholder)
    - `editor.tsx`: Image editor screen with picker and canvas
- **components/**: Reusable UI components with platform-specific variants (`.ios.tsx` suffix)
  - `themed-view.tsx`, `themed-text.tsx`: Theme-aware wrappers
  - `haptic-tab.tsx`: Tab bar with haptic feedback
  - `editor/`: Editor-specific components (in progress)
  - `ui/icon-symbol.tsx`: SF Symbols icon wrapper (has `.ios.tsx` variant)
- **constants/theme.ts**: Color palette (`Colors`) and font definitions (`Fonts`) for light/dark themes
- **hooks/**: Custom hooks including platform-specific variants (`.web.ts` suffix)
  - `use-color-scheme.ts`: Color scheme detection hook
  - `use-theme-color.ts`: Theme color utility hook
  - `use-image-picker.ts`: Image selection from camera/library
  - `use-media-library.ts`: Save images to device photo library
- **store/**: Zustand state management
  - `editor-store.ts`: Editor state (image, paths, colors, tools)
- **types/**: TypeScript type definitions
  - `editor.types.ts`: Editor-related interfaces

### Key Patterns

- **Path alias**: `@/*` maps to project root (e.g., `import { Colors } from '@/constants/theme'`)
  - Configured in `tsconfig.json`
  - Always use `@/` for imports instead of relative paths

- **Platform-specific files**: Use `.ios.tsx`, `.android.tsx`, or `.web.ts` suffixes for platform variants
  - Example: `icon-symbol.tsx` has `icon-symbol.ios.tsx` variant
  - React Native automatically picks the correct file per platform
  - Use when behavior differs significantly between platforms

- **Theming Pattern**: All components use themed wrappers
  ```typescript
  import { useColorScheme } from '@/hooks/use-color-scheme';
  import { Colors } from '@/constants/theme';

  const colorScheme = useColorScheme();
  const color = Colors[colorScheme ?? 'light'].tint;
  ```
  - Always use `ThemedView` and `ThemedText` instead of raw View/Text
  - Colors automatically adapt to light/dark mode
  - Use `Colors[colorScheme ?? 'light'].property` for dynamic theming

- **Icon Usage Pattern**: Use `IconSymbol` component with SF Symbols
  ```typescript
  import { IconSymbol } from '@/components/ui/icon-symbol';

  <IconSymbol size={28} name="house.fill" color={color} />
  ```
  - SF Symbols names (e.g., "house.fill", "paintbrush.fill", "photo.on.rectangle")
  - Has iOS-specific implementation for better native integration
  - Size and color are customizable props

- **Navigation**: expo-router with file-based routing
  - Stack navigator at root (`app/_layout.tsx`)
  - Tabs navigator in `app/(tabs)/_layout.tsx`
  - `unstable_settings.anchor` defines initial route (currently "index")

### Configuration

- **TypeScript**: Strict mode enabled, extends expo/tsconfig.base
- **New Architecture**: React Native new arch enabled (`newArchEnabled: true`)
- **React Compiler**: Experimental React Compiler enabled
- **Typed Routes**: expo-router typed routes enabled for type-safe navigation

## Current Implementation Status

**Completed (Phases 1-7):**
- ✅ Dependencies installed and configured (Zustand, Skia, Image Picker, Media Library, File System, View Shot)
- ✅ Permissions configured in app.json for iOS and Android
- ✅ Folder structure created (components/editor/, hooks/, store/, types/)
- ✅ TypeScript types defined ([types/editor.types.ts](types/editor.types.ts))
- ✅ Zustand store implemented ([store/editor-store.ts](store/editor-store.ts))
- ✅ Image picker hooks with permission handling ([hooks/use-image-picker.ts](hooks/use-image-picker.ts))
- ✅ Media library save hook ([hooks/use-media-library.ts](hooks/use-media-library.ts))
- ✅ Editor screen with full editing UI ([app/(tabs)/editor.tsx](app/(tabs)/editor.tsx))
- ✅ Tab navigation with Editor tab integrated
- ✅ Drawing canvas with Skia ([components/editor/drawing-canvas.tsx](components/editor/drawing-canvas.tsx))
- ✅ Color palette component ([components/editor/color-palette.tsx](components/editor/color-palette.tsx))
- ✅ Toolbar with Save/Clear/Undo ([components/editor/toolbar.tsx](components/editor/toolbar.tsx))
- ✅ GestureHandlerRootView configured in root layout

**Remaining (Phase 8):**
- ⏳ Testing and polish

---

## Responsive Design (Phase 9)

Make the app responsive across phones, tablets, and PC/web.

### Required Dependency

```bash
npm install react-native-responsive-screen
```

**react-native-responsive-screen** provides percentage-based sizing utilities:
- `widthPercentageToDP(percent)` - Width relative to screen
- `heightPercentageToDP(percent)` - Height relative to screen
- Works consistently across all device sizes

### Target Breakpoints
- **Phone**: < 768px width
- **Tablet**: 768px - 1024px width
- **Desktop/PC**: > 1024px width

### Todo List

- [ ] Install `react-native-responsive-screen`
- [ ] Create `hooks/use-responsive.ts` - Centralized breakpoint utilities with percentage helpers
- [ ] Update `components/editor/drawing-canvas.tsx` - Responsive canvas sizing (max 600px on desktop)
- [ ] Update `app/(tabs)/editor.tsx` - Max-width content container (800px on desktop)
- [ ] Update `components/editor/color-palette.tsx` - Scaled button sizes
- [ ] Update `components/editor/toolbar.tsx` - Scaled toolbar
- [ ] Test on phone, tablet, and desktop widths

### Implementation Approach

Use `react-native-responsive-screen` for percentage-based sizing combined with breakpoints:

```typescript
// hooks/use-responsive.ts
import { useWindowDimensions } from 'react-native';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

export function useResponsive() {
  const { width, height } = useWindowDimensions();

  const isPhone = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;

  // Percentage-based sizing
  const canvasWidth = isDesktop ? Math.min(wp('60%'), 600) : isTablet ? wp('70%') : wp('90%');
  const contentMaxWidth = isDesktop ? Math.min(wp('80%'), 800) : isTablet ? wp('85%') : wp('95%');

  return {
    width, height, isPhone, isTablet, isDesktop,
    canvasWidth, contentMaxWidth,
    wp, hp  // Export helpers for component use
  };
}
```

### Usage Example

```typescript
import { useResponsive } from '@/hooks/use-responsive';

function MyComponent() {
  const { wp, hp, isTablet, canvasWidth } = useResponsive();

  return (
    <View style={{
      width: canvasWidth,
      padding: wp('5%'),      // 5% of screen width
      marginTop: hp('2%'),    // 2% of screen height
    }}>
      {/* content */}
    </View>
  );
}
```

---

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

**✅ Already Installed:**
- **expo-image-picker** (~17.0.10): Select images from library or take photos with camera
- **@shopify/react-native-skia** (2.2.12): High-performance 2D drawing canvas with hardware acceleration
- **expo-media-library** (~18.2.1): Save images to device photo library with proper permissions
- **expo-file-system** (~19.0.21): File management for temporary image storage
- **react-native-view-shot** (4.0.3): Capture canvas view as image file
- **zustand** (^5.0.9): Lightweight state management library (~1KB)

**⏳ Not Yet Installed:**
- **reanimated-color-picker** (^3.1.1): Color picker UI component

Install missing dependencies with:
```bash
npx expo install reanimated-color-picker
```

### Permissions Required

**✅ Already Configured in [app.json](app.json)**

The app requires the following permissions, which are already configured:

- **iOS** (in `ios.infoPlist`):
  - ✅ `NSPhotoLibraryUsageDescription` - "This app needs access to your photo library to select images for editing."
  - ✅ `NSCameraUsageDescription` - "This app needs access to your camera to take photos for editing."
  - ✅ `NSPhotoLibraryAddUsageDescription` - "This app needs permission to save edited images to your photo library."

- **Android** (in `android.permissions`):
  - ✅ `CAMERA` - Take photos
  - ✅ `READ_EXTERNAL_STORAGE` - Read photos from storage
  - ✅ `WRITE_EXTERNAL_STORAGE` - Save photos to storage (Android < 10)
  - ✅ `READ_MEDIA_IMAGES` - Read media images (Android 13+)

- **Expo Plugins** (in `plugins` array):
  - ✅ `expo-image-picker` plugin with camera and photos permissions
  - ✅ `expo-media-library` plugin with save permissions

**No additional permission configuration needed** - the app is ready to request permissions at runtime.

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

#### Phase 1: Setup & Dependencies ✅ (Est. 20 mins)
- [x] Install all dependencies (Zustand, Skia, Image Picker, Media Library, File System, View Shot)
- [x] Update app.json with camera and photo library permissions
- [x] Create folder structure (components/editor/, hooks/, store/, utils/, types/)
- [x] Create types/editor.types.ts with TypeScript interfaces
- [x] Create store/editor-store.ts with Zustand store implementation

#### Phase 2: Image Picker Hook ✅ (Est. 20 mins)
- [x] Create hooks/use-image-picker.ts with permission handling
- [x] Implement camera launch functionality
- [x] Implement photo library picker functionality
- [x] Add permission request logic with user-friendly messages
- [x] Handle permission denials gracefully

#### Phase 3: Editor Screen & Navigation ✅ (Est. 20 mins)
- [x] Create app/(tabs)/editor.tsx screen
- [x] Update app/(tabs)/_layout.tsx to add Editor tab
- [x] Add "Upload Image" and "Take Photo" buttons
- [x] Display selected image preview
- [x] Integrate with existing theme system (light/dark mode)

#### Phase 4: Drawing Canvas with Skia ✅ (Est. 45 mins)
- [x] Create components/editor/drawing-canvas.tsx
- [x] Set up Skia Canvas with image background layer
- [x] Implement touch gesture handlers for drawing
- [x] Connect to Zustand store for path management
- [x] Render drawing paths with proper colors and stroke width
- [x] Optimize for 60fps performance

#### Phase 5: Color Palette ✅ (Est. 25 mins)
- [x] Create components/editor/color-palette.tsx
- [x] Design color grid UI with 8-12 predefined colors
- [x] Add selected color indicator (border/checkmark)
- [x] Connect to Zustand store (setSelectedColor action)
- [x] Style with theme colors for light/dark mode support

#### Phase 6: Save Functionality ✅ (Est. 30 mins)
- [x] Create hooks/use-media-library.ts for saving images
- [x] Implement canvas screenshot capture using react-native-view-shot
- [x] Add media library save function with permission requests
- [x] Show success/error alerts after save attempt
- [x] Clean up temporary files after saving

#### Phase 7: Toolbar & Actions ✅ (Est. 20 mins)
- [x] Create components/editor/toolbar.tsx
- [x] Add Save button with loading state (use isSaving from store)
- [x] Add Clear canvas button (use clearPaths action)
- [x] Add Undo button (use undoLastPath action)
- [x] Connect all buttons to Zustand store actions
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
