import { useRouter } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';

import ActionButton from '../../components/ActionButton';
import AnimalImage from '../../components/AnimalImage';
import ChoiceChip from '../../components/ChoiceChip';
import EmptyState from '../../components/EmptyState';
import ScreenContent from '../../components/ScreenContent';
import ScreenHeading from '../../components/ScreenHeading';
import { colors, radius, spacing } from '../../constants/theme';
import { useFarmMatch } from '../../context/FarmMatchContext';
import { errorMessage } from '../../services/errorMessage';
import type { Animal } from '../../types/animal';

export default function MyAnimalsScreen() {
  const router = useRouter();
  const { ownAnimals, ownStatus, setOwnStatus, updateAnimal, removeAnimal, stats } = useFarmMatch();
  const active = ownAnimals.filter((animal) => animal.status === 'active');
  const drafts = ownAnimals.filter((animal) => animal.status === 'draft');
  const animals = ownStatus === 'active' ? active : drafts;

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
          onPress={() => router.push({ pathname: '/animal/add', params: { from: 'my-animals' } })}
        />
      </View>
      <View style={styles.choices}>
        <ChoiceChip label={`Actief (${active.length})`} selected={ownStatus === 'active'} onPress={() => setOwnStatus('active')} />
        <ChoiceChip label={`Concepten (${drafts.length})`} selected={ownStatus === 'draft'} onPress={() => setOwnStatus('draft')} />
      </View>
      {animals.length === 0 && (
        <EmptyState
          icon={{ android: 'agriculture', ios: 'house' }}
          title={ownStatus === 'active' ? 'Je hebt geen actieve dieren.' : 'Je hebt geen concepten.'}
          description="Voeg een dier toe of pas de publicatiestatus van een bestaand dier aan."
        />
      )}
      {animals.map((animal) => (
        <View key={animal.id} style={styles.card}>
          <View style={styles.summary}>
            <AnimalImage photo={animal.photo}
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
            {animal.status === 'draft' && (
              <ActionButton label="Publiceren" accessibilityLabel={`Publiceer ${animal.name}`}
                onPress={() => void updateAnimal(animal.id, { status: 'active' })
                  .catch((error) => Alert.alert('Publiceren mislukt', errorMessage(error)))} />
            )}
            <ActionButton
              label="Verwijder"
              accessibilityLabel={`Verwijder ${animal.name}`}
              onPress={() => confirmDelete(animal)}
              secondary
            />
          </View>
        </View>
      ))}
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.name}>Activiteit</Text>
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
      </View>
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
