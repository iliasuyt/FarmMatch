import { useRouter } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import AnimalCard from '../../components/AnimalCard';
import EmptyState from '../../components/EmptyState';
import ScreenContent from '../../components/ScreenContent';
import ScreenHeading from '../../components/ScreenHeading';
import { colors, spacing } from '../../constants/theme';
import { useFarmMatch } from '../../context/FarmMatchContext';
import { filterAnimals } from '../../data/animalRules';

type DiscoverActionProps = {
  label: string;
  icon: SymbolViewProps['name'];
  onPress: () => void;
  primary?: boolean;
};

function DiscoverAction({ label, icon, onPress, primary }: DiscoverActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.action, primary && styles.primaryAction, pressed && styles.pressed]}
    >
      <SymbolView name={icon} size={24} tintColor={primary ? colors.surface : colors.primary} />
    </Pressable>
  );
}

export default function DiscoverScreen() {
  const router = useRouter();
  const { filters, unreviewedAnimals, reviewAnimal } = useFarmMatch();
  const [animal] = filterAnimals(unreviewedAnimals, filters);

  return (
    <ScreenContent>
      <View style={styles.heading}>
        <View style={styles.headingText}>
          <ScreenHeading category="ONTDEK" title="Dieren in jouw regio" />
        </View>
        <DiscoverAction
          label="Filters openen"
          icon={{ android: 'tune', ios: 'slider.horizontal.3' }}
          onPress={() => router.push('/filters')}
        />
      </View>
      {animal ? (
        <>
          <AnimalCard animal={animal} />
          <View style={styles.actions}>
            <DiscoverAction
              label="Dier overslaan"
              icon={{ android: 'close', ios: 'xmark' }}
              onPress={() => reviewAnimal(animal.id, 'skip')}
            />
            <DiscoverAction
              label="Dierdetails openen"
              icon={{ android: 'info', ios: 'info.circle' }}
              onPress={() => router.push({ pathname: '/animal/[id]', params: { id: animal.id, from: 'discover' } })}
            />
            <DiscoverAction
              label="Interesse tonen"
              icon={{ android: 'favorite', ios: 'heart.fill' }}
              onPress={() => reviewAnimal(animal.id, 'like')}
              primary
            />
          </View>
        </>
      ) : (
        <EmptyState
          icon={{ android: 'search', ios: 'magnifyingglass' }}
          title={unreviewedAnimals.length ? 'Geen dieren met deze filters.' : 'Je hebt alle beschikbare dieren bekeken.'}
          description={unreviewedAnimals.length ? 'Pas je filters aan om meer dieren te zien.' : 'Kom later terug om nieuwe dieren te ontdekken.'}
        />
      )}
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
  actions: { flexDirection: 'row', justifyContent: 'center', gap: spacing.large, paddingBottom: spacing.small },
});
