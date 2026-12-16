import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radius, spacing } from '../constants/theme';
import { defaultFilters } from '../data/animalOptions';
import { getUnreviewedAnimals } from '../data/animalRules';
import { currentOwner, initialOwnAnimals, mockAnimals } from '../data/mockAnimals';
import { loadFarmMatch, saveFarmMatch, type FarmMatchData } from '../services/storageService';
import type { Animal, AnimalFilters, AnimalInput, PublicationStatus } from '../types/animal';

type FarmMatchContextValue = FarmMatchData & {
  animals: Animal[];
  unreviewedAnimals: Animal[];
  ownStatus: PublicationStatus;
  setOwnStatus: (status: PublicationStatus) => void;
  reviewAnimal: (id: string, action: 'like' | 'skip') => void;
  applyFilters: (filters: AnimalFilters) => void;
  addAnimal: (input: AnimalInput) => void;
  updateAnimal: (id: string, input: AnimalInput) => void;
  removeAnimal: (id: string) => void;
};

type Session = {
  data: FarmMatchData;
  changed: boolean;
};

const FarmMatchContext = createContext<FarmMatchContextValue | null>(null);

const initialData: FarmMatchData = {
  ownAnimals: initialOwnAnimals,
  filters: defaultFilters,
  likedIds: [],
  skippedIds: [],
};

export function FarmMatchProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [saveAttempt, setSaveAttempt] = useState(0);
  const [ownStatus, setOwnStatus] = useState<PublicationStatus>('active');

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await loadFarmMatch();
        if (active) {
          setSession({ data: data ?? initialData, changed: false });
        }
      } catch {
        if (active) {
          setLoadError(true);
        }
      }
    }

    void load();
    return () => { active = false; };
  }, [loadAttempt]);

  useEffect(() => {
    if (!session?.changed) {
      return;
    }
    let active = true;
    const data = session.data;

    async function save() {
      try {
        await saveFarmMatch(data);
      } catch {
        if (active) {
          Alert.alert('Opslaan mislukt', 'Je wijzigingen staan nog in de app. Probeer opnieuw vóór je de app afsluit.', [
            { text: 'Sluiten', style: 'cancel' },
            { text: 'Opnieuw proberen', onPress: () => setSaveAttempt((attempt) => attempt + 1) },
          ]);
        }
      }
    }

    void save();
    return () => { active = false; };
  }, [session, saveAttempt]);

  function changeData(update: (data: FarmMatchData) => FarmMatchData) {
    setSession((current) => {
      if (!current) {
        return current;
      }
      const data = update(current.data);
      return data === current.data ? current : { data, changed: true };
    });
  }

  function reviewAnimal(id: string, action: 'like' | 'skip') {
    changeData((data) => {
      const animal = mockAnimals.find((candidate) => candidate.id === id);
      if (
        !animal || animal.ownerId === currentOwner.ownerId || animal.status !== 'active'
        || data.likedIds.includes(id) || data.skippedIds.includes(id)
      ) {
        return data;
      }
      if (action === 'like') {
        return { ...data, likedIds: [...data.likedIds, id] };
      }
      return { ...data, skippedIds: [...data.skippedIds, id] };
    });
  }

  function applyFilters(filters: AnimalFilters) {
    changeData((data) => ({ ...data, filters }));
  }

  function addAnimal(input: AnimalInput) {
    const timestamp = Date.now();
    changeData((data) => {
      let suffix = 0;
      let id = `own-${timestamp}-${suffix}`;
      while (data.ownAnimals.some((animal) => animal.id === id)) {
        suffix += 1;
        id = `own-${timestamp}-${suffix}`;
      }
      const animal = { ...input, ...currentOwner, id };
      return { ...data, ownAnimals: [...data.ownAnimals, animal] };
    });
    setOwnStatus(input.status);
  }

  function updateAnimal(id: string, input: AnimalInput) {
    if (!session?.data.ownAnimals.some((animal) => animal.id === id && animal.ownerId === currentOwner.ownerId)) {
      return;
    }
    changeData((data) => ({
      ...data,
      ownAnimals: data.ownAnimals.map((animal) =>
        animal.id === id && animal.ownerId === currentOwner.ownerId ? { ...animal, ...input } : animal
      ),
    }));
    setOwnStatus(input.status);
  }

  function removeAnimal(id: string) {
    changeData((data) => ({
      ...data,
      ownAnimals: data.ownAnimals.filter((animal) => animal.id !== id || animal.ownerId !== currentOwner.ownerId),
    }));
  }

  if (!session) {
    return (
      <SafeAreaView style={styles.loading}>
        {loadError ? (
          <View style={styles.message}>
            <Text style={styles.messageText}>Je FarmMatch-gegevens konden niet worden geladen.</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setLoadError(false);
                setLoadAttempt((attempt) => attempt + 1);
              }}
              style={styles.retry}
            >
              <Text style={styles.retryText}>Opnieuw proberen</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.messageText}>FarmMatch laden…</Text>
          </>
        )}
      </SafeAreaView>
    );
  }

  const { data } = session;
  const ownAnimals = data.ownAnimals.filter((animal) => animal.ownerId === currentOwner.ownerId);

  return (
    <FarmMatchContext.Provider value={{
      ...data,
      ownAnimals,
      animals: [...mockAnimals, ...ownAnimals],
      unreviewedAnimals: getUnreviewedAnimals(mockAnimals, data.likedIds, data.skippedIds),
      ownStatus,
      setOwnStatus,
      reviewAnimal,
      applyFilters,
      addAnimal,
      updateAnimal,
      removeAnimal,
    }}>
      {children}
    </FarmMatchContext.Provider>
  );
}

export function useFarmMatch() {
  const context = useContext(FarmMatchContext);
  if (!context) {
    throw new Error('FarmMatchProvider is missing');
  }
  return context;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.medium,
    padding: spacing.large,
    backgroundColor: colors.background,
  },
  message: { alignItems: 'center', gap: spacing.medium },
  messageText: { color: colors.primary, fontSize: 16, textAlign: 'center' },
  retry: { backgroundColor: colors.primary, borderRadius: radius.small, padding: spacing.medium, minHeight: 48 },
  retryText: { color: colors.surface, fontWeight: '700' },
});
