import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import ActionButton from '../../components/ActionButton';
import AnimalImage from '../../components/AnimalImage';
import EmptyState from '../../components/EmptyState';
import RequestStatus from '../../components/RequestStatus';
import ScreenContent from '../../components/ScreenContent';
import ScreenHeading from '../../components/ScreenHeading';
import { colors, radius, spacing } from '../../constants/theme';
import { useFarmMatch } from '../../context/FarmMatchContext';
import { useAuth } from '../../context/AuthContext';
import { purposeDescriptions } from '../../data/animalOptions';
import { ApiError, errorMessage } from '../../services/api';
import type { Animal } from '../../types/animal';

function PhotoGallery({ animal }: { animal: Animal }) {
  const [page, setPage] = useState(0);
  const [width, setWidth] = useState(0);
  const photos = animal.photoIds ?? [];

  if (photos.length <= 1) {
    return <AnimalImage photo={animal.photo} selection={photos[0] ? { id: photos[0] } : undefined}
      style={styles.image} label={`Afbeelding van ${animal.name}`} />;
  }

  return (
    <View style={styles.gallery} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 && (
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(event) => {
            const { contentOffset, layoutMeasurement } = event.nativeEvent;
            const next = Math.round(contentOffset.x / layoutMeasurement.width);
            setPage(Math.max(0, Math.min(photos.length - 1, next)));
          }}>
          {photos.map((id, index) => (
            <AnimalImage key={id} photo={animal.photo} selection={{ id }} style={[styles.image, { width }]}
              label={`Foto ${index + 1} van ${photos.length} van ${animal.name}`} />
          ))}
        </ScrollView>
      )}
      <Text style={styles.galleryCount} accessibilityLiveRegion="polite">{page + 1}/{photos.length} foto’s</Text>
    </View>
  );
}

export default function AnimalDetailsScreen() {
  const router = useRouter();
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();
  const { user, request } = useAuth();
  const { unreviewedAnimals, reviewAnimal } = useFarmMatch();
  const [animal, setAnimal] = useState<Animal | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setAnimal(null);
    request<Animal>(`/animals/${encodeURIComponent(id)}`)
      .then((result) => { if (active) setAnimal(result); })
      .catch((problem) => {
        if (active && !(problem instanceof ApiError && problem.status === 404)) setError(errorMessage(problem));
      }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, request, attempt]);

  async function review(action: 'like' | 'skip') {
    if (busy) return;
    setBusy(true);
    setReviewError('');
    try {
      if (!(await reviewAnimal(id, action))) return;
      if (from === 'discover' && router.canGoBack()) {
        router.back();
      } else {
        router.replace('/');
      }
    } catch (problem) {
      setReviewError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  if (loading || error) {
    return <ScreenContent bottomSafeArea>
      <RequestStatus loading={loading} error={error} onRetry={() => setAttempt((value) => value + 1)} />
    </ScreenContent>;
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

  const isOwn = animal.ownerId === user?.id;
  const canReview = !isOwn && unreviewedAnimals.some((item) => item.id === animal.id);
  const metrics = [
    { label: 'Leeftijd', value: `${animal.age} jaar` },
    { label: 'Gewicht', value: `${animal.weight} kg` },
    { label: 'Vaccinaties', value: animal.vaccinated ? 'In orde' : 'Niet bevestigd' },
  ];
  if (animal.milkYield != null) {
    metrics.push({ label: 'Melkproductie', value: `${animal.milkYield} L per dag` });
  }

  return (
    <ScreenContent bottomSafeArea>
      <PhotoGallery key={animal.id} animal={animal} />
      <ScreenHeading title={animal.name} />
      <Text style={styles.intro}>{animal.breed} · {animal.sex}</Text>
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
        <Text style={styles.copy}>{animal.location} · {animal.region}</Text>
        <Text style={styles.value}>{animal.purpose}</Text>
        <Text style={styles.copy}>{purposeDescriptions[animal.purpose]}</Text>
        {isOwn && <Text style={styles.muted}>{animal.status === 'active' ? 'Actief' : 'Concept'}</Text>}
      </View>
      {canReview && (
        <View style={styles.actions}>
          <View style={styles.action}><ActionButton label="Overslaan" onPress={() => review('skip')} disabled={busy} secondary /></View>
          <View style={styles.action}><ActionButton label="Interesse" onPress={() => review('like')} disabled={busy} /></View>
        </View>
      )}
      <RequestStatus error={reviewError} />
    </ScreenContent>
  );
}

const styles = StyleSheet.create({
  gallery: { width: '100%', gap: spacing.small },
  galleryCount: { color: colors.secondaryText, textAlign: 'center', fontSize: 15 },
  image: {
    width: '100%', aspectRatio: 640 / 587, maxHeight: 300, borderRadius: radius.large,
    backgroundColor: colors.accent, overlayColor: colors.background,
  },
  intro: { color: colors.secondaryText, fontSize: 16 },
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
