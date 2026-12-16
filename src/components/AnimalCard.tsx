import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '../constants/theme';
import type { Animal } from '../types/animal';
import AnimalImage from './AnimalImage';

export default function AnimalCard({ animal }: { animal: Animal }) {
  const cover = animal.photoIds?.[0];
  return (
    <View style={styles.card}>
      <AnimalImage photo={animal.photo} selection={cover ? { id: cover } : undefined}
        style={styles.image} label={`Afbeelding van ${animal.name}`} />
      <View style={styles.info}>
        <Text accessibilityRole="header" style={styles.name}>{animal.name}</Text>
        <Text style={styles.subtitle}>{animal.breed} · {animal.sex} · {animal.age} jaar · {animal.location}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.large, overflow: 'hidden', backgroundColor: colors.primary },
  image: { width: '100%', aspectRatio: 640 / 587, maxHeight: 340, backgroundColor: colors.accent },
  info: { gap: spacing.small, padding: spacing.medium },
  name: { color: colors.surface, fontSize: 28, fontWeight: '700' },
  subtitle: { color: colors.accent, fontSize: 15, lineHeight: 21 },
});
