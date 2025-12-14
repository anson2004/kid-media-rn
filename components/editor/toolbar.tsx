/**
 * Toolbar component with Save, Clear, and Undo buttons
 */

import { StyleSheet, View, Pressable, ActivityIndicator } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useEditorStore } from '@/store/editor-store';

interface ToolbarProps {
  onSave: () => void;
}

export function Toolbar({ onSave }: ToolbarProps) {
  const colorScheme = useColorScheme();
  const tintColor = Colors[colorScheme ?? 'light'].tint;

  // Use individual selectors to avoid stale state issues
  const paths = useEditorStore((state) => state.paths);
  const isSaving = useEditorStore((state) => state.isSaving);
  const selectedImageUri = useEditorStore((state) => state.selectedImageUri);
  const clearPaths = useEditorStore((state) => state.clearPaths);
  const undoLastPath = useEditorStore((state) => state.undoLastPath);

  const hasPaths = paths.length > 0;
  // Save is enabled when we have an image (always true when toolbar is shown) and not currently saving
  const saveEnabled = selectedImageUri !== null && !isSaving;
  const undoEnabled = hasPaths && !isSaving;

  return (
    <View style={styles.container}>
      {/* Undo Button */}
      <Pressable
        style={[styles.button, !undoEnabled && styles.buttonDisabled]}
        onPress={undoLastPath}
        disabled={!undoEnabled}
        accessibilityLabel="Undo last stroke"
        accessibilityRole="button"
      >
        <IconSymbol
          size={24}
          name="arrow.uturn.backward"
          color={undoEnabled ? tintColor : '#999'}
        />
        <ThemedText style={[styles.buttonText, !undoEnabled && styles.textDisabled]}>
          Undo
        </ThemedText>
      </Pressable>

      {/* Clear Button */}
      <Pressable
        style={[styles.button, !hasPaths && styles.buttonDisabled]}
        onPress={clearPaths}
        disabled={!hasPaths || isSaving}
        accessibilityLabel="Clear all strokes"
        accessibilityRole="button"
      >
        <IconSymbol
          size={24}
          name="trash"
          color={hasPaths ? '#FF3B30' : '#999'}
        />
        <ThemedText style={[styles.buttonText, !hasPaths && styles.textDisabled]}>
          Clear
        </ThemedText>
      </Pressable>

      {/* Save Button */}
      <Pressable
        style={[
          styles.button,
          styles.saveButton,
          !saveEnabled && styles.saveButtonDisabled,
        ]}
        onPress={onSave}
        disabled={!saveEnabled}
        accessibilityLabel="Save edited image"
        accessibilityRole="button"
      >
        {isSaving ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <IconSymbol size={24} name="square.and.arrow.down" color="#fff" />
        )}
        <ThemedText style={styles.saveButtonText}>
          {isSaving ? 'Saving...' : 'Save'}
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: 12,
    gap: 8,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    minWidth: 80,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  textDisabled: {
    color: '#999',
  },
  saveButton: {
    backgroundColor: '#34C759',
    flex: 1,
    maxWidth: 140,
  },
  saveButtonDisabled: {
    backgroundColor: '#999',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
