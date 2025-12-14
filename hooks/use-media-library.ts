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
   * Request media library write permissions
   * Note: In Expo Go, permission API may fail but saving still works
   */
  const requestSavePermission = async (): Promise<boolean> => {
    try {
      // Request permission - use false to only request photos (not audio)
      const { status, accessPrivileges } = await MediaLibrary.requestPermissionsAsync(false);

      // On Android 13+, 'limited' access is sufficient for saving photos
      if (status === 'granted' || accessPrivileges === 'limited' || accessPrivileges === 'all') {
        return true;
      }

      Alert.alert(
        'Permission Required',
        'Please enable photo library access in your device settings to save images.',
        [{ text: 'OK' }]
      );
      return false;
    } catch {
      // Permission API may fail in Expo Go but saving still works
      // Proceed without explicit permission check
      return true;
    }
  };

  /**
   * Save an image to the device photo library
   * @param uri - The URI of the image to save
   * @returns true if successful, false otherwise
   */
  const saveImageToLibrary = async (uri: string): Promise<boolean> => {
    setIsSaving(true);
    setError(null);

    try {
      // Request permission first
      const hasPermission = await requestSavePermission();
      console.log('Media library permission granted:', hasPermission);
      if (!hasPermission) {
        setIsSaving(false);
        return false;
      }

      // Ensure URI has file:// prefix
      const fileUri = uri.startsWith('file://') ? uri : `file://${uri}`;
      console.log('Attempting to save image from:', fileUri);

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
