import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import ActionButton from '../components/ActionButton';
import ChoiceChip from '../components/ChoiceChip';
import InputField from '../components/InputField';
import RequestStatus from '../components/RequestStatus';
import ScreenContent from '../components/ScreenContent';
import ScreenHeading from '../components/ScreenHeading';
import { colors, radius, spacing } from '../constants/theme';
import { useFarmMatch } from '../context/FarmMatchContext';
import { breeds, defaultFilters, purposeDescriptions, purposes, regions, sexes } from '../data/animalOptions';
import { filterAnimals, parseAnimalNumber } from '../data/animalRules';
import { errorMessage } from '../services/errorMessage';

export default function FiltersScreen() {
  const router = useRouter();
  const { filters, unreviewedAnimals, applyFilters } = useFarmMatch();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState(filters);
  const [minAge, setMinAge] = useState(filters.minAge?.toString() ?? '');
  const [maxAge, setMaxAge] = useState(filters.maxAge?.toString() ?? '');
  const selected = { ...draft, minAge: parseAnimalNumber(minAge), maxAge: parseAnimalNumber(maxAge) };
  const invalidAge = (minAge.trim() !== '' && selected.minAge === null)
    || (maxAge.trim() !== '' && selected.maxAge === null);
  const wrongOrder = selected.minAge !== null && selected.maxAge !== null && selected.minAge > selected.maxAge;
  const problem = invalidAge ? 'Voer geldige leeftijden in, of laat de velden leeg.'
    : wrongOrder ? 'De minimumleeftijd mag niet hoger zijn dan de maximumleeftijd.' : '';
  const count = filterAnimals(unreviewedAnimals, selected).length;

  function reset() {
    setDraft(defaultFilters);
    setMinAge('');
    setMaxAge('');
  }

  async function apply() {
    if (problem || saving) return;
    setSaving(true);
    setError('');
    try {
      await applyFilters(selected);
      if (router.canGoBack()) router.back();
      else router.replace('/');
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScreenContent bottomSafeArea footer={(
      <ActionButton
        label={problem ? 'Controleer je leeftijden' : `Toon ${count} ${count === 1 ? 'dier' : 'dieren'}`}
        onPress={apply}
        disabled={saving || Boolean(problem)}
      />
    )}>
      <RequestStatus error={error} />
      <View style={styles.heading}>
        <View style={styles.headingText}><ScreenHeading title="Zoekfilters" /></View>
        <ActionButton label="Wis filters" onPress={reset} secondary />
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.title}>Ras</Text>
        <View style={styles.choices}>
          <ChoiceChip label="Alle rassen" selected={draft.breed === null} onPress={() => setDraft({ ...draft, breed: null })} />
          {breeds.map((breed) => (
            <ChoiceChip key={breed} label={breed} selected={draft.breed === breed} onPress={() => setDraft({ ...draft, breed })} />
          ))}
        </View>
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.title}>Leeftijd in jaren</Text>
        <View style={styles.choices}>
          <View style={styles.age}>
            <InputField label="Minimumleeftijd" value={minAge} onChangeText={setMinAge} placeholder="Geen minimum" keyboardType="decimal-pad" />
          </View>
          <View style={styles.age}>
            <InputField label="Maximumleeftijd" value={maxAge} onChangeText={setMaxAge} placeholder="Geen maximum" keyboardType="decimal-pad" />
          </View>
        </View>
        {Boolean(problem) && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.help}>{problem}</Text>}
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.title}>Regio</Text>
        <Text style={styles.help}>Filter op provincie of gewest van de hoeve.</Text>
        <View style={styles.choices}>
          <ChoiceChip label="Alle regio’s" selected={draft.region === null} onPress={() => setDraft({ ...draft, region: null })} />
          {regions.map((region) => (
            <ChoiceChip key={region} label={region} selected={draft.region === region} onPress={() => setDraft({ ...draft, region })} />
          ))}
        </View>
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.title}>Geslacht</Text>
        <View style={styles.choices}>
          <ChoiceChip label="Alle geslachten" selected={draft.sex === null} onPress={() => setDraft({ ...draft, sex: null })} />
          {sexes.map((sex) => (
            <ChoiceChip key={sex} label={sex} selected={draft.sex === sex} onPress={() => setDraft({ ...draft, sex })} />
          ))}
        </View>
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.title}>Doel van de eigenaar</Text>
        <View style={styles.choices}>
          <ChoiceChip label="Alle doelen" selected={draft.purpose === null} onPress={() => setDraft({ ...draft, purpose: null })} />
          {purposes.map((purpose) => (
            <ChoiceChip key={purpose} label={purpose} selected={draft.purpose === purpose} onPress={() => setDraft({ ...draft, purpose })} />
          ))}
        </View>
        {draft.purpose && <Text style={styles.help}>{purposeDescriptions[draft.purpose]}</Text>}
      </View>
    </ScreenContent>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.medium },
  headingText: { flexGrow: 1 },
  section: {
    borderRadius: radius.large, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.surface, padding: spacing.medium, gap: spacing.medium,
  },
  title: { color: colors.primary, fontSize: 18, fontWeight: '700' },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.small },
  age: { flexBasis: 126, flexGrow: 1 },
  help: { color: colors.secondaryText, fontSize: 15 },
});
