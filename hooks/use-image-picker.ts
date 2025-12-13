/**
 * Custom hook for image picking with permission handling
 * Provides camera and photo library access with proper error handling
 */

import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Platform } from 'react-native';
import type { ImagePickerResult } from '@/types/editor.types';

interface UseImagePickerReturn {
  pickImageFromLibrary: () => Promise<ImagePickerResult | null>;
  pickImageFromCamera: () => Promise<ImagePickerResult | null>;
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook for selecting images from camera or photo library
 * Handles permissions and provides user-friendly error messages
 */
export function useImagePicker(): UseImagePickerReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Request camera permissions with user-friendly error handling
   */
  const requestCameraPermission = async (): Promise<boolean> => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Camera Permission Required',
          'Please enable camera access in your device settings to take photos.',
          [{ text: 'OK' }]
        );
        return false;
      }

      return true;
    } catch (err) {
      setError('Failed to request camera permission');
      return false;
    }
  };

  /**
   * Request media library permissions with user-friendly error handling
   */
  const requestMediaLibraryPermission = async (): Promise<boolean> => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Photo Library Permission Required',
          'Please enable photo library access in your device settings to select images.',
          [{ text: 'OK' }]
        );
        return false;
      }

      return true;
    } catch (err) {
      setError('Failed to request media library permission');
      return false;
    }
  };

  /**
   * Pick an image from the photo library
   */
  const pickImageFromLibrary = async (): Promise<ImagePickerResult | null> => {
    setIsLoading(true);
    setError(null);

    try {
      // Request permission first
      const hasPermission = await requestMediaLibraryPermission();
      if (!hasPermission) {
        setIsLoading(false);
        return null;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 1,
        exif: false,
      });

      if (result.canceled) {
        setIsLoading(false);
        return null;
      }

      const asset = result.assets[0];
      setIsLoading(false);

      return {
        uri: asset.uri,
        width: asset.width,
        height: asset.height,
      };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to pick image';
      setError(errorMessage);
      setIsLoading(false);

      Alert.alert(
        'Error',
        'Failed to select image. Please try again.',
        [{ text: 'OK' }]
      );

      return null;
    }
  };

  /**
   * Pick an image from the camera
   */
  const pickImageFromCamera = async (): Promise<ImagePickerResult | null> => {
    setIsLoading(true);
    setError(null);

    try {
      // Request permission first
      const hasPermission = await requestCameraPermission();
      if (!hasPermission) {
        setIsLoading(false);
        return null;
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 1,
        exif: false,
      });

      if (result.canceled) {
        setIsLoading(false);
        return null;
      }

      const asset = result.assets[0];
      setIsLoading(false);

      return {
        uri: asset.uri,
        width: asset.width,
        height: asset.height,
      };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to take photo';
      setError(errorMessage);
      setIsLoading(false);

      Alert.alert(
        'Error',
        'Failed to take photo. Please try again.',
        [{ text: 'OK' }]
      );

      return null;
    }
  };

  return {
    pickImageFromLibrary,
    pickImageFromCamera,
    isLoading,
    error,
  };
}
