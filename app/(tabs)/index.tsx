import { StyleSheet, ScrollView, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function HomeScreen() {
  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <IconSymbol
          size={80}
          color="#0a7ea4"
          name="house.fill"
          style={styles.icon}
        />
        <ThemedText type="title" style={styles.title}>
          Welcome to KidMedia
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.content}>
        <ThemedText style={styles.subtitle}>
          Image Editor App
        </ThemedText>
        <ThemedText style={styles.text}>
          Upload photos, draw on them with different colors, and save your creations to your device.
        </ThemedText>

        <View style={styles.features}>
          <ThemedView style={styles.feature}>
            <IconSymbol size={24} name="photo" color="#0a7ea4" />
            <ThemedText style={styles.featureText}>Upload images from library or camera</ThemedText>
          </ThemedView>

          <ThemedView style={styles.feature}>
            <IconSymbol size={24} name="paintbrush" color="#0a7ea4" />
            <ThemedText style={styles.featureText}>Draw with multiple colors</ThemedText>
          </ThemedView>

          <ThemedView style={styles.feature}>
            <IconSymbol size={24} name="arrow.down.doc" color="#0a7ea4" />
            <ThemedText style={styles.featureText}>Save to photo library</ThemedText>
          </ThemedView>
        </View>

        <ThemedText style={styles.callToAction}>
          Get started by tapping the Editor tab below!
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
    textAlign: 'center',
  },
  content: {
    padding: 20,
    gap: 20,
  },
  subtitle: {
    fontSize: 24,
    fontWeight: '600',
  },
  text: {
    fontSize: 16,
    lineHeight: 24,
  },
  features: {
    gap: 16,
    marginTop: 8,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 8,
  },
  featureText: {
    fontSize: 16,
    flex: 1,
  },
  callToAction: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 20,
  },
});
