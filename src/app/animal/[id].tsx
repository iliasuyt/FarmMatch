import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import ActionButton from '../../components/ActionButton';
import AnimalImage from '../../components/AnimalImage';
import EmptyState from '../../components/EmptyState';
import ScreenContent from '../../components/ScreenContent';
import ScreenHeading from '../../components/ScreenHeading';
import { colors, radius, spacing } from '../../constants/theme';
import { useFarmMatch } from '../../context/FarmMatchContext';
import { purposeDescriptions } from '../../data/animalOptions';
import { currentOwner } from '../../data/mockAnimals';

export default function AnimalDetailsScreen() {
  const router = useRouter();
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();
  const { animals, unreviewedAnimals, reviewAnimal } = useFarmMatch();
  const animal = animals.find((item) =>
    item.id === id && (item.status === 'active' || item.ownerId === currentOwner.ownerId)
  );

  function review(action: 'like' | 'skip') {
    reviewAnimal(id, action);
    if (from === 'discover' && router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  if (!animal) {
    return (
      <ScreenContent bottomSafeArea>
        <EmptyState
          icon={{ android: 'search', ios: 'magnifyingglass' }}
          title="Dier niet gevonden."
          description="Dit dierenprofiel is niet beschikbaar."
        />
      </ScreenContent>
    );
  }

  const isOwn = animal.ownerId === currentOwner.ownerId;
  const canReview = unreviewedAnimals.some((item) => item.id === animal.id);
  const metrics = [
    { label: 'Leeftijd', value: `${animal.age} jaar` },
    { label: 'Gewicht', value: `${animal.weight} kg` },
    { label: 'Vaccinaties', value: animal.vaccinated ? 'In orde' : 'Niet bevestigd' },
  ];
  if (animal.milkYield !== undefined) {
    metrics.push({ label: 'Melkproductie', value: `${animal.milkYield} L per dag` });
  }

  return (
    <ScreenContent bottomSafeArea>
      <AnimalImage photo={animal.photo} style={styles.image} label={`Rundillustratie bij ${animal.name}`} />
      <ScreenHeading title={animal.name} />
      <Text style={styles.intro}>{animal.breed} · {animal.sex}</Text>
      {animal.verified && <Text style={styles.badge}>✓ Geverifieerd</Text>}
      <View style={styles.metrics}>
        {metrics.map((metric) => (
          <View key={metric.label} style={styles.metric}>
            <Text style={styles.muted}>{metric.label}</Text>
            <Text style={styles.value}>{metric.value}</Text>
          </View>
        ))}
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Gezondheid en afstamming</Text>
        <Text style={styles.copy}>Gezondheidsstatus · {animal.health}</Text>
        <Text style={styles.copy}>Vader · {animal.father || 'Onbekend'}</Text>
        <Text style={styles.copy}>Moeder · {animal.mother || 'Onbekend'}</Text>
      </View>
      {animal.description && (
        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Beschrijving</Text>
          <Text style={styles.copy}>{animal.description}</Text>
        </View>
      )}
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>{animal.farmName}</Text>
        <Text style={styles.copy}>{animal.location}{!isOwn && ` · ${animal.distance} km`}</Text>
        <Text style={styles.value}>{animal.purpose}</Text>
        <Text style={styles.copy}>{purposeDescriptions[animal.purpose]}</Text>
        {isOwn && <Text style={styles.muted}>{animal.status === 'active' ? 'Actief' : 'Concept'}</Text>}
      </View>
      {canReview && (
        <View style={styles.actions}>
          <View style={styles.action}><ActionButton label="Overslaan" onPress={() => review('skip')} secondary /></View>
          <View style={styles.action}><ActionButton label="Interesse" onPress={() => review('like')} /></View>
        </View>
      )}
    </ScreenContent>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', aspectRatio: 1.4, borderRadius: radius.large, backgroundColor: colors.accent },
  intro: { color: colors.secondaryText, fontSize: 16 },
  badge: {
    alignSelf: 'flex-start', color: colors.primary, backgroundColor: colors.accent,
    fontWeight: '700', paddingHorizontal: spacing.medium, paddingVertical: spacing.small, borderRadius: radius.large,
  },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.small },
  metric: {
    flexBasis: '46%', flexGrow: 1, backgroundColor: colors.accent, borderRadius: radius.small,
    padding: spacing.medium, gap: spacing.small,
  },
  muted: { color: colors.secondaryText, fontSize: 15 },
  value: { color: colors.primary, fontSize: 17, fontWeight: '700' },
  section: {
    padding: spacing.large, gap: spacing.small, backgroundColor: colors.surface, borderRadius: radius.large,
    borderColor: colors.border, borderWidth: 1,
  },
  sectionTitle: { color: colors.primary, fontSize: 19, fontWeight: '700' },
  copy: { color: colors.text, fontSize: 16, lineHeight: 23 },
  actions: { flexDirection: 'row', gap: spacing.medium },
  action: { flex: 1 },
});
