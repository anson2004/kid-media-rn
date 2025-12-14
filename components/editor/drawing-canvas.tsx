/**
 * Drawing canvas component using React Native Skia
 * Displays image background with touch-based drawing overlay
 */

import { useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import {
  Canvas,
  Path,
  Skia,
  Image as SkiaImage,
  useImage,
  SkPath,
} from '@shopify/react-native-skia';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

import { useEditorStore } from '@/store/editor-store';
import type { DrawingPath, Point } from '@/types/editor.types';

interface DrawingCanvasProps {
  imageUri: string;
}

/**
 * Convert DrawingPath points to Skia Path
 */
const createSkiaPath = (drawingPath: DrawingPath): SkPath => {
  const path = Skia.Path.Make();
  const { points } = drawingPath;

  if (points.length === 0) return path;

  path.moveTo(points[0].x, points[0].y);

  for (let i = 1; i < points.length; i++) {
    path.lineTo(points[i].x, points[i].y);
  }

  return path;
};

export function DrawingCanvas({ imageUri }: DrawingCanvasProps) {
  const { width: screenWidth } = useWindowDimensions();
  const canvasSize = screenWidth - 40; // Account for padding

  const image = useImage(imageUri);

  // Get store state and actions separately to avoid re-render issues
  const paths = useEditorStore((state) => state.paths);
  const currentPath = useEditorStore((state) => state.currentPath);
  const startPath = useEditorStore((state) => state.startPath);
  const addPointToPath = useEditorStore((state) => state.addPointToPath);
  const endPath = useEditorStore((state) => state.endPath);

  // Pan gesture for drawing
  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .onStart((event) => {
          const point: Point = { x: event.x, y: event.y };
          startPath(point);
        })
        .onUpdate((event) => {
          const point: Point = { x: event.x, y: event.y };
          addPointToPath(point);
        })
        .onEnd(() => {
          endPath();
        })
        .minDistance(1)
        .runOnJS(true),
    [startPath, addPointToPath, endPath]
  );

  return (
    <GestureDetector gesture={panGesture}>
      <View style={[styles.container, { width: canvasSize, height: canvasSize }]}>
        <Canvas style={styles.canvas}>
          {/* Background image */}
          {image && (
            <SkiaImage
              image={image}
              x={0}
              y={0}
              width={canvasSize}
              height={canvasSize}
              fit="contain"
            />
          )}

          {/* Completed drawing paths */}
          {paths.map((drawingPath) => (
            <Path
              key={drawingPath.id}
              path={createSkiaPath(drawingPath)}
              color={drawingPath.color}
              style="stroke"
              strokeWidth={drawingPath.width}
              strokeCap="round"
              strokeJoin="round"
            />
          ))}

          {/* Current path being drawn */}
          {currentPath && (
            <Path
              path={createSkiaPath(currentPath)}
              color={currentPath.color}
              style="stroke"
              strokeWidth={currentPath.width}
              strokeCap="round"
              strokeJoin="round"
            />
          )}
        </Canvas>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
  },
  canvas: {
    flex: 1,
  },
});
