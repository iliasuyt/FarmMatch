import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import ActionButton from '../../components/ActionButton';
import AnimalImage from '../../components/AnimalImage';
import ChoiceChip from '../../components/ChoiceChip';
import EmptyState from '../../components/EmptyState';
import RequestStatus from '../../components/RequestStatus';
import ScreenContent from '../../components/ScreenContent';
import ScreenHeading from '../../components/ScreenHeading';
import { colors, radius, spacing } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../services/api';
import type { Match } from '../../types/conversation';

const categories = ['Alle', 'Nieuw', 'In gesprek'] as const;

export default function MatchesScreen() {
  const { request } = useAuth();
  const router = useRouter();
  const [matches, setMatches] = useState<Match[]>([]);
  const [category, setCategory] = useState<(typeof categories)[number]>('Alle');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useFocusEffect(useCallback(() => {
    let active = true;
    setLoading(true);
    setError('');
    request<Match[]>('/matches')
      .then((result) => { if (active) setMatches(result); })
      .catch((problem) => { if (active) setError(errorMessage(problem)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [request, attempt]));

  const visible = matches.filter((match) =>
    category === 'Alle' || (category === 'Nieuw' ? match.lastMessage === null : match.lastMessage !== null)
  );
  const refresh = () => setAttempt((value) => value + 1);

  return (
    <ScreenContent>
      <ScreenHeading category="CONTACTEN" title="Jouw matches" />
      <RequestStatus loading={loading} error={error} onRetry={refresh} />
      {!loading && !error && (
        <>
          <Text style={styles.meta}>{matches.length} {matches.length === 1 ? 'actieve match' : 'actieve matches'}</Text>
          <View style={styles.filters}>
            {categories.map((option) => (
              <ChoiceChip key={option} label={option} selected={category === option} onPress={() => setCategory(option)} />
            ))}
          </View>
          {visible.length === 0 && <EmptyState icon={{ android: 'favorite', ios: 'heart' }}
            title={matches.length ? 'Geen matches in deze selectie.' : 'Je hebt nog geen matches.'}
            description={matches.length ? 'Kies een andere categorie.' : 'Bij wederzijdse interesse verschijnt je match hier.'} />}
          {visible.map((match) => (
            <Pressable key={match.id} accessibilityRole="button"
              onPress={() => router.push({ pathname: '/chat/[id]', params: { id: match.id } })}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
              <AnimalImage photo={match.photo} selection={match.coverPhotoId ? { id: match.coverPhotoId } : undefined} style={styles.image} />
              <View style={styles.copy}>
                <Text style={styles.title}>{match.animalName} · {match.farmName}</Text>
                <Text style={styles.meta} numberOfLines={2}>{match.lastMessage ?? 'Nieuw gesprek'}</Text>
                <Text style={styles.meta}>{new Date(match.lastActivity).toLocaleString('nl-BE', { dateStyle: 'short', timeStyle: 'short' })}</Text>
                {match.unread > 0 && <Text style={styles.unread}>{match.unread} ongelezen</Text>}
              </View>
            </Pressable>
          ))}
          <ActionButton label="Matches vernieuwen" onPress={refresh} secondary />
        </>
      )}
    </ScreenContent>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.small },
  card: {
    borderRadius: radius.large, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
    flexDirection: 'row', alignItems: 'center', padding: spacing.medium, gap: spacing.medium,
  },
  pressed: { opacity: 0.7 },
  image: { width: 64, height: 64, borderRadius: radius.small, backgroundColor: colors.accent, overlayColor: colors.surface },
  copy: { flex: 1, gap: 4 },
  title: { fontSize: 17, color: colors.primary, fontWeight: '700' },
  meta: { color: colors.secondaryText, fontSize: 15 },
  unread: {
    alignSelf: 'flex-start', color: colors.primary, fontSize: 15, fontWeight: '700', backgroundColor: colors.accent,
    borderRadius: radius.small, paddingHorizontal: spacing.small, paddingVertical: 4,
  },
});
