import { useRef } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import ViewShot, { captureRef } from 'react-native-view-shot';

import { ColorPalette } from '@/components/editor/color-palette';
import { DrawingCanvas } from '@/components/editor/drawing-canvas';
import { Toolbar } from '@/components/editor/toolbar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useImagePicker } from '@/hooks/use-image-picker';
import { useMediaLibrary } from '@/hooks/use-media-library';
import { useEditorStore } from '@/store/editor-store';

export default function EditorScreen() {
  const colorScheme = useColorScheme();
  const viewShotRef = useRef<ViewShot>(null);

  const { pickImageFromLibrary, pickImageFromCamera, isLoading } = useImagePicker();
  const { saveImageToLibrary } = useMediaLibrary();

  const {
    selectedImageUri,
    setSelectedImageUri,
    setIsSaving,
    reset,
  } = useEditorStore();

  const handlePickFromLibrary = async () => {
    const result = await pickImageFromLibrary();
    if (result) {
      reset();
      setSelectedImageUri(result.uri);
    }
  };

  const handleTakePhoto = async () => {
    const result = await pickImageFromCamera();
    if (result) {
      reset();
      setSelectedImageUri(result.uri);
    }
  };

  const handleClearImage = () => {
    reset();
  };

  const handleSave = async () => {
    if (!viewShotRef.current) return;

    try {
      setIsSaving(true);

      // Capture the canvas view as an image using captureRef
      // Use 'tmpfile' result type to get a proper file URI for MediaLibrary
      const uri = await captureRef(viewShotRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      });

      if (uri) {
        // Ensure URI has proper file:// prefix for MediaLibrary
        const fileUri = uri.startsWith('file://') ? uri : `file://${uri}`;
        console.log('Captured image URI:', fileUri);
        await saveImageToLibrary(fileUri);
      } else {
        Alert.alert('Error', 'Failed to capture image. Please try again.');
      }
    } catch (error) {
      console.error('Failed to save image:', error);
      Alert.alert('Error', 'Failed to save image. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <IconSymbol
          size={60}
          color={Colors[colorScheme ?? 'light'].tint}
          name="paintbrush.fill"
          style={styles.icon}
        />
        <ThemedText type="title" style={styles.title}>
          Image Editor
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.content}>
        {!selectedImageUri ? (
          <>
            <ThemedText style={styles.subtitle}>Get Started</ThemedText>
            <ThemedText style={styles.description}>
              Select an image to start editing
            </ThemedText>

            <View style={styles.buttonContainer}>
              <Pressable
                style={[
                  styles.button,
                  styles.primaryButton,
                  isLoading && styles.buttonDisabled,
                ]}
                onPress={handlePickFromLibrary}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <IconSymbol size={28} name="photo.on.rectangle" color="#fff" />
                    <ThemedText style={styles.buttonTextPrimary}>
                      Choose from Library
                    </ThemedText>
                  </>
                )}
              </Pressable>

              <Pressable
                style={[
                  styles.button,
                  styles.secondaryButton,
                  isLoading && styles.buttonDisabled,
                ]}
                onPress={handleTakePhoto}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color={Colors[colorScheme ?? 'light'].tint} />
                ) : (
                  <>
                    <IconSymbol
                      size={28}
                      name="camera.fill"
                      color={Colors[colorScheme ?? 'light'].tint}
                    />
                    <ThemedText style={styles.buttonTextSecondary}>
                      Take Photo
                    </ThemedText>
                  </>
                )}
              </Pressable>
            </View>
          </>
        ) : (
          <>
            {/* Drawing Canvas */}
            <ViewShot
              ref={viewShotRef}
              style={styles.canvasContainer}
            >
              <DrawingCanvas imageUri={selectedImageUri} />
            </ViewShot>

            {/* Color Palette */}
            <ThemedView style={styles.paletteContainer}>
              <ThemedText style={styles.sectionTitle}>Colors</ThemedText>
              <ColorPalette />
            </ThemedView>

            {/* Toolbar */}
            <Toolbar onSave={handleSave} />

            {/* Change Image Button */}
            <View style={styles.buttonContainer}>
              <Pressable
                style={[styles.button, styles.clearButton]}
                onPress={handleClearImage}
              >
                <IconSymbol size={24} name="photo.badge.plus" color="#0a7ea4" />
                <ThemedText style={styles.changeButtonText}>
                  Choose Different Image
                </ThemedText>
              </Pressable>
            </View>
          </>
        )}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 20,
  },
  icon: {
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
  },
  content: {
    padding: 20,
    gap: 16,
  },
  subtitle: {
    fontSize: 22,
    fontWeight: '600',
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 8,
  },
  buttonContainer: {
    gap: 12,
    marginTop: 8,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    minHeight: 60,
  },
  primaryButton: {
    backgroundColor: '#0a7ea4',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#0a7ea4',
  },
  clearButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#0a7ea4',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonTextPrimary: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  buttonTextSecondary: {
    fontSize: 18,
    fontWeight: '600',
  },
  changeButtonText: {
    color: '#0a7ea4',
    fontSize: 16,
    fontWeight: '600',
  },
  canvasContainer: {
    alignItems: 'center',
  },
  paletteContainer: {
    borderRadius: 12,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    paddingTop: 12,
  },
});
