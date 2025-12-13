/**
 * Custom hook for saving images to device media library
 * Handles permissions and provides save functionality with error handling
 */

import { useState } from 'react';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';
import { Alert, Platform } from 'react-native';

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
   */
  const requestSavePermission = async (): Promise<boolean> => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please enable photo library access in your device settings to save images.',
          [{ text: 'OK' }]
        );
        return false;
      }

      return true;
    } catch (err) {
      setError('Failed to request permission');
      return false;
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
      if (!hasPermission) {
        setIsSaving(false);
        return false;
      }

      // Verify file exists
      const fileInfo = await FileSystem.getInfoAsync(uri);
      if (!fileInfo.exists) {
        throw new Error('Image file does not exist');
      }

      // Save to media library
      const asset = await MediaLibrary.createAssetAsync(uri);

      if (!asset) {
        throw new Error('Failed to create media library asset');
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
        'Failed to save image. Please try again.',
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
