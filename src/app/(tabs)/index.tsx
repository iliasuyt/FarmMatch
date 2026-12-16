import { useRouter } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useState } from 'react';
import { PanResponder, Pressable, StyleSheet, View } from 'react-native';

import ActionButton from '../../components/ActionButton';
import AnimalCard from '../../components/AnimalCard';
import EmptyState from '../../components/EmptyState';
import ScreenContent from '../../components/ScreenContent';
import ScreenHeading from '../../components/ScreenHeading';
import RequestStatus from '../../components/RequestStatus';
import { colors, spacing } from '../../constants/theme';
import { useFarmMatch } from '../../context/FarmMatchContext';
import { filterAnimals } from '../../data/animalRules';
import { errorMessage } from '../../services/api';
import type { Animal } from '../../types/animal';

type ReviewAction = 'like' | 'skip';

function SwipeAnimalCard({ animal, disabled, onReview }: {
  animal: Animal;
  disabled: boolean;
  onReview: (id: string, action: ReviewAction) => void;
}) {
  const swipe = PanResponder.create({
    onMoveShouldSetPanResponder: (_, { dx, dy, numberActiveTouches }) =>
      !disabled && numberActiveTouches === 1 && Math.abs(dx) > Math.abs(dy),
    onPanResponderRelease: (_, { dx, dy }) => {
      if (!disabled && Math.abs(dx) >= 64 && Math.abs(dx) > Math.abs(dy)) {
        onReview(animal.id, dx < 0 ? 'skip' : 'like');
      }
    },
  });

  return <View {...swipe.panHandlers}><AnimalCard animal={animal} /></View>;
}

type DiscoverActionProps = {
  label: string;
  icon: SymbolViewProps['name'];
  onPress: () => void;
  primary?: boolean;
  disabled?: boolean;
};

function DiscoverAction({ label, icon, onPress, primary, disabled }: DiscoverActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.action, primary && styles.primaryAction, (pressed || disabled) && styles.pressed]}
    >
      <SymbolView name={icon} size={24} tintColor={primary ? colors.surface : colors.primary} />
    </Pressable>
  );
}

export default function DiscoverScreen() {
  const router = useRouter();
  const { filters, unreviewedAnimals, reviewAnimal, loading, loadError, reload } = useFarmMatch();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [animal] = filterAnimals(unreviewedAnimals, filters);

  async function review(id: string, action: ReviewAction) {
    if (animal?.id !== id || busy) return;
    setBusy(true);
    setError('');
    try {
      await reviewAnimal(id, action);
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  const actions = !loading && !loadError && animal && (
    <View style={styles.actions}>
      <DiscoverAction
        label="Dier overslaan"
        icon={{ android: 'close', ios: 'xmark' }}
        onPress={() => review(animal.id, 'skip')}
        disabled={busy}
      />
      <DiscoverAction
        label="Dierdetails openen"
        icon={{ android: 'info', ios: 'info.circle' }}
        onPress={() => router.push({ pathname: '/animal/[id]', params: { id: animal.id, from: 'discover' } })}
        disabled={busy}
      />
      <DiscoverAction
        label="Interesse tonen"
        icon={{ android: 'favorite', ios: 'heart.fill' }}
        onPress={() => review(animal.id, 'like')}
        disabled={busy}
        primary
      />
    </View>
  );

  return (
    <ScreenContent footer={actions}>
      <View style={styles.heading}>
        <View style={styles.headingText}>
          <ScreenHeading category="ONTDEK" title="Dieren in jouw regio" />
        </View>
        <DiscoverAction
          label="Filters openen"
          icon={{ android: 'tune', ios: 'slider.horizontal.3' }}
          onPress={() => router.push('/filters')}
          disabled={loading || Boolean(loadError) || busy}
        />
      </View>
      <RequestStatus loading={loading} error={loadError || error} onRetry={loadError ? reload : undefined} />
      {!loading && !loadError && (animal ? (
        <SwipeAnimalCard key={animal.id} animal={animal} disabled={busy} onReview={review} />
      ) : (
        <EmptyState
          icon={{ android: 'search', ios: 'magnifyingglass' }}
          title={unreviewedAnimals.length ? 'Geen dieren met deze filters.' : 'Je hebt alle beschikbare dieren bekeken.'}
          description={unreviewedAnimals.length ? 'Pas je filters aan om meer dieren te zien.' : 'Kom later terug om nieuwe dieren te ontdekken.'}
        />
      ))}
      {!loading && !loadError && <ActionButton label="Dieren vernieuwen" onPress={reload} disabled={busy} secondary />}
    </ScreenContent>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.medium },
  headingText: { flex: 1 },
  action: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryAction: { backgroundColor: colors.primary, borderColor: colors.primary },
  pressed: { opacity: 0.65 },
  actions: { flexDirection: 'row', justifyContent: 'center', gap: spacing.large },
});
