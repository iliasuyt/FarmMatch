import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import ActionButton from '../../components/ActionButton';
import AnimalImage from '../../components/AnimalImage';
import ChoiceChip from '../../components/ChoiceChip';
import EmptyState from '../../components/EmptyState';
import RequestStatus from '../../components/RequestStatus';
import ScreenContent from '../../components/ScreenContent';
import ScreenHeading from '../../components/ScreenHeading';
import { colors, radius, spacing } from '../../constants/theme';
import { useFarmMatch } from '../../context/FarmMatchContext';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../services/api';
import type { Animal } from '../../types/animal';

type AnimalStats = { receivedInterests: number; newMatchesThisMonth: number };

export default function MyAnimalsScreen() {
  const router = useRouter();
  const { request } = useAuth();
  const { ownAnimals, ownStatus, setOwnStatus, removeAnimal, loading, loadError, reload } = useFarmMatch();
  const [stats, setStats] = useState<AnimalStats | null>(null);
  const [statsError, setStatsError] = useState('');
  const [statsAttempt, setStatsAttempt] = useState(0);
  const active = ownAnimals.filter((animal) => animal.status === 'active');
  const drafts = ownAnimals.filter((animal) => animal.status === 'draft');
  const animals = ownStatus === 'active' ? active : drafts;

  useFocusEffect(useCallback(() => {
    if (loading || loadError) return;
    let active = true;
    setStatsError('');
    setStats(null);
    request<AnimalStats>('/animals/mine/stats')
      .then((result) => { if (active) setStats(result); })
      .catch((error) => { if (active) setStatsError(errorMessage(error)); });
    return () => { active = false; };
  }, [request, ownAnimals, loading, loadError, statsAttempt]));

  function confirmDelete(animal: Animal) {
    Alert.alert('Dier verwijderen?', `Wil je ${animal.name} definitief verwijderen?`, [
      { text: 'Annuleren', style: 'cancel' },
      { text: 'Verwijderen', style: 'destructive', onPress: () => {
        void removeAnimal(animal.id).catch((error) => Alert.alert('Verwijderen mislukt', errorMessage(error)));
      } },
    ], { cancelable: true });
  }

  return (
    <ScreenContent>
      <View style={styles.heading}>
        <View style={styles.headingText}><ScreenHeading category="BEHEER" title="Mijn dieren" /></View>
        <ActionButton
          label="Voeg toe"
          disabled={loading || Boolean(loadError)}
          onPress={() => router.push({ pathname: '/animal/add', params: { from: 'my-animals' } })}
        />
      </View>
      <View style={styles.choices}>
        <ChoiceChip label={`Actief (${active.length})`} selected={ownStatus === 'active'} onPress={() => setOwnStatus('active')} />
        <ChoiceChip label={`Concepten (${drafts.length})`} selected={ownStatus === 'draft'} onPress={() => setOwnStatus('draft')} />
      </View>
      <RequestStatus loading={loading} error={loadError} onRetry={reload} />
      {!loading && !loadError && animals.length === 0 && (
        <EmptyState
          icon={{ android: 'agriculture', ios: 'house' }}
          title={ownStatus === 'active' ? 'Je hebt geen actieve dieren.' : 'Je hebt geen concepten.'}
          description="Voeg een dier toe of pas de publicatiestatus van een bestaand dier aan."
        />
      )}
      {!loading && !loadError && animals.map((animal) => (
        <View key={animal.id} style={styles.card}>
          <View style={styles.summary}>
            <AnimalImage photo={animal.photo} selection={animal.photoIds?.[0] ? { id: animal.photoIds[0] } : undefined}
              style={styles.thumbnail} />
            <View style={styles.summaryText}>
              <Text accessibilityRole="header" style={styles.name}>{animal.name}</Text>
              <Text style={styles.meta}>{animal.breed} · {animal.age} jaar</Text>
              <Text style={styles.status}>{animal.status === 'active' ? 'Actief' : 'Concept'}</Text>
            </View>
          </View>
          <View style={styles.choices}>
            <ActionButton
              label="Details"
              accessibilityLabel={`Details van ${animal.name}`}
              onPress={() => router.push({ pathname: '/animal/[id]', params: { id: animal.id } })}
              secondary
            />
            <ActionButton
              label="Bewerk"
              accessibilityLabel={`Bewerk ${animal.name}`}
              onPress={() => router.push({ pathname: '/animal/edit/[id]', params: { id: animal.id, from: 'my-animals' } })}
              secondary
            />
            <ActionButton
              label="Verwijder"
              accessibilityLabel={`Verwijder ${animal.name}`}
              onPress={() => confirmDelete(animal)}
              secondary
            />
          </View>
        </View>
      ))}
      {!loading && !loadError && (
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.name}>Activiteit</Text>
          <RequestStatus loading={!stats && !statsError} error={statsError} onRetry={() => setStatsAttempt((value) => value + 1)} />
          {stats && (
            <View style={styles.choices}>
              <View style={styles.stat}>
                <Text style={styles.name}>{stats.receivedInterests}</Text>
                <Text style={styles.meta}>Interesses voor actieve dieren</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.name}>{stats.newMatchesThisMonth}</Text>
                <Text style={styles.meta}>Nieuwe matches deze maand</Text>
              </View>
            </View>
          )}
        </View>
      )}
    </ScreenContent>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.medium },
  headingText: { flexGrow: 1 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.small },
  card: {
    padding: spacing.medium, gap: spacing.medium, borderRadius: radius.large, borderWidth: 1,
    borderColor: colors.border, backgroundColor: colors.surface,
  },
  summary: { flexDirection: 'row', alignItems: 'center', gap: spacing.medium },
  thumbnail: { width: 76, height: 76, borderRadius: radius.small, backgroundColor: colors.accent, overlayColor: colors.surface },
  stat: { flexBasis: 105, flexGrow: 1, gap: 4, padding: spacing.medium, backgroundColor: colors.accent, borderRadius: radius.small },
  summaryText: { flex: 1, gap: 4 },
  name: { color: colors.primary, fontSize: 20, fontWeight: '700' },
  meta: { color: colors.secondaryText, fontSize: 15 },
  status: {
    alignSelf: 'flex-start', color: colors.primary, fontWeight: '700', backgroundColor: colors.accent,
    borderRadius: radius.small, paddingHorizontal: spacing.small, paddingVertical: 4,
  },
});
