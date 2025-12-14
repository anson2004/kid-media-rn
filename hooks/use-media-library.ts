/**
 * Custom hook for saving images to device media library
 * Handles permissions and provides save functionality with error handling
 */

import { File, Paths } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import { useState } from 'react';
import { Alert } from 'react-native';

interface UseMediaLibraryReturn {
  saveImageToLibrary: (uri: string) => Promise<boolean>;
  isSaving: boolean;
  error: string | null;
}

/**
 * Hook for saving images to device photo library
 * Handles permissions and provides user-friendly error messages
 */
export function useMediaLibrary(): UseMediaLibraryReturn {
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Save an image to the device photo library
   * @param uri - The URI of the image to save
   * @returns true if successful, false otherwise
   *
   * Note: We skip explicit permission request because:
   * 1. Expo Go's MediaLibrary.requestPermissionsAsync() tries to request AUDIO permission
   *    which isn't in Expo Go's AndroidManifest, causing an error
   * 2. MediaLibrary.createAssetAsync() will prompt for permission if needed
   * 3. On Android 10+, saving to media library doesn't require READ permission
   */
  const saveImageToLibrary = async (uri: string): Promise<boolean> => {
    setIsSaving(true);
    setError(null);

    try {
      // Ensure URI has file:// prefix
      const fileUri = uri.startsWith('file://') ? uri : `file://${uri}`;

      // Create a File instance from the source URI
      const sourceFile = new File(fileUri);

      // Check if source file exists
      if (!sourceFile.exists) {
        throw new Error('Image file does not exist');
      }

      // Create destination file in document directory
      const filename = `kidmedia_${Date.now()}.png`;
      const destFile = new File(Paths.document, filename);

      // Copy file to document directory (more reliable for MediaLibrary)
      sourceFile.copy(destFile);
      console.log('Copied file to:', destFile.uri);

      // Save to media library from the new location
      const asset = await MediaLibrary.createAssetAsync(destFile.uri);
      console.log('Created asset:', asset);

      if (!asset) {
        throw new Error('Failed to create media library asset');
      }

      // Clean up the temporary copy
      try {
        destFile.delete();
      } catch {
        // Ignore cleanup errors
      }

      setIsSaving(false);

      // Show success message
      Alert.alert(
        'Success',
        'Image saved to your photo library!',
        [{ text: 'OK' }]
      );

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save image';
      setError(errorMessage);
      setIsSaving(false);

      Alert.alert(
        'Error',
        `Failed to save image: ${errorMessage}`,
        [{ text: 'OK' }]
      );

      console.error('Save to library error:', err);
      return false;
    }
  };

  return {
    saveImageToLibrary,
    isSaving,
    error,
  };
}
