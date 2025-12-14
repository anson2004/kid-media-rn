/**
 * Color palette component for selecting brush colors
 */

import { StyleSheet, View, Pressable } from 'react-native';

import { useEditorStore } from '@/store/editor-store';
import { useColorScheme } from '@/hooks/use-color-scheme';

/**
 * Predefined color options for the palette
 */
const COLORS = [
  '#000000', // Black
  '#FFFFFF', // White
  '#FF3B30', // Red
  '#FF9500', // Orange
  '#FFCC00', // Yellow
  '#34C759', // Green
  '#007AFF', // Blue
  '#5856D6', // Purple
  '#AF52DE', // Magenta
  '#FF2D55', // Pink
];

export function ColorPalette() {
  const colorScheme = useColorScheme();
  const { selectedColor, setSelectedColor } = useEditorStore();

  const borderColor = colorScheme === 'dark' ? '#444' : '#ddd';

  return (
    <View style={styles.container}>
      {COLORS.map((color) => {
        const isSelected = selectedColor === color;
        const isWhite = color === '#FFFFFF';

        return (
          <Pressable
            key={color}
            style={[
              styles.colorButton,
              { backgroundColor: color },
              isWhite && { borderColor: borderColor, borderWidth: 1 },
              isSelected && styles.selectedButton,
            ]}
            onPress={() => setSelectedColor(color)}
            accessibilityLabel={`Select ${color} color`}
            accessibilityRole="button"
          >
            {isSelected && (
              <View
                style={[
                  styles.checkmark,
                  { borderColor: isWhite || color === '#FFCC00' ? '#000' : '#fff' },
                ]}
              />
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
  },
  colorButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedButton: {
    transform: [{ scale: 1.1 }],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  checkmark: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
});
