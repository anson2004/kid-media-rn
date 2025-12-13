import { StyleSheet, ScrollView } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function ExploreScreen() {
  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <IconSymbol
          size={80}
          color="#808080"
          name="paperplane.fill"
          style={styles.icon}
        />
        <ThemedText type="title" style={styles.title}>
          Explore
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.content}>
        <ThemedText style={styles.text}>
          This screen is ready for your content.
        </ThemedText>
        <ThemedText style={styles.text}>
          The image editor feature is being implemented in the Editor tab.
        </ThemedText>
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
    gap: 16,
  },
  text: {
    fontSize: 16,
    lineHeight: 24,
  },
});
