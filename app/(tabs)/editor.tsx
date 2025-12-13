import { StyleSheet, ScrollView, View, Pressable, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useImagePicker } from '@/hooks/use-image-picker';
import { useEditorStore } from '@/store/editor-store';

export default function EditorScreen() {
  const colorScheme = useColorScheme();
  const { pickImageFromLibrary, pickImageFromCamera, isLoading } = useImagePicker();
  const { selectedImageUri, setSelectedImageUri, reset } = useEditorStore();

  const handlePickFromLibrary = async () => {
    const result = await pickImageFromLibrary();
    if (result) {
      reset(); // Clear previous state
      setSelectedImageUri(result.uri);
    }
  };

  const handleTakePhoto = async () => {
    const result = await pickImageFromCamera();
    if (result) {
      reset(); // Clear previous state
      setSelectedImageUri(result.uri);
    }
  };

  const handleClearImage = () => {
    reset();
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <IconSymbol
          size={80}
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
            <ThemedText style={styles.subtitle}>
              Get Started
            </ThemedText>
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
            <ThemedText style={styles.subtitle}>
              Image Selected
            </ThemedText>

            <View style={styles.imageContainer}>
              <Image
                source={{ uri: selectedImageUri }}
                style={styles.previewImage}
                contentFit="contain"
              />
            </View>

            <View style={styles.buttonContainer}>
              <Pressable
                style={[styles.button, styles.clearButton]}
                onPress={handleClearImage}
              >
                <IconSymbol size={24} name="trash" color="#ff3b30" />
                <ThemedText style={styles.clearButtonText}>
                  Clear Image
                </ThemedText>
              </Pressable>
            </View>

            <ThemedView style={styles.infoBox}>
              <IconSymbol size={20} name="info.circle" color={Colors[colorScheme ?? 'light'].tint} />
              <ThemedText style={styles.infoText}>
                Drawing canvas and color palette coming soon!
              </ThemedText>
            </ThemedView>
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
    paddingTop: 60,
    paddingBottom: 30,
  },
  icon: {
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
  },
  content: {
    padding: 20,
    gap: 20,
  },
  subtitle: {
    fontSize: 24,
    fontWeight: '600',
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 8,
  },
  buttonContainer: {
    gap: 12,
    marginTop: 12,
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
    borderColor: '#ff3b30',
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
  clearButtonText: {
    color: '#ff3b30',
    fontSize: 16,
    fontWeight: '600',
  },
  imageContainer: {
    width: '100%',
    height: 300,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  infoBox: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(10, 126, 164, 0.1)',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
});
