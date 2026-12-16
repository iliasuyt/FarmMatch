import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '../constants/theme';
import type { Animal } from '../types/animal';
import AnimalImage from './AnimalImage';

export default function AnimalCard({ animal }: { animal: Animal }) {
  return (
    <View style={styles.card}>
      <View>
        <AnimalImage photo={animal.photo} style={styles.image} label={`Rundillustratie bij ${animal.name}`} />
        {animal.verified && <Text style={styles.badge}>✓ Geverifieerd</Text>}
      </View>
      <View style={styles.info}>
        <Text accessibilityRole="header" style={styles.name}>{animal.name}</Text>
        <Text style={styles.subtitle}>{animal.breed} · {animal.sex} · {animal.age} jaar · {animal.distance} km</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.large, overflow: 'hidden', backgroundColor: colors.primary },
  image: { width: '100%', aspectRatio: 1.12, backgroundColor: colors.accent },
  badge: {
    position: 'absolute',
    top: spacing.medium,
    left: spacing.medium,
    maxWidth: '85%',
    paddingHorizontal: spacing.medium,
    paddingVertical: spacing.small,
    borderRadius: radius.large,
    backgroundColor: colors.surface,
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  info: { gap: spacing.small, padding: spacing.large },
  name: { color: colors.surface, fontSize: 28, fontWeight: '700' },
  subtitle: { color: colors.accent, fontSize: 15, lineHeight: 21 },
});
