import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '../constants/theme';
import { regions } from '../data/animalOptions';
import { demoEmailPattern } from '../data/demoData';
import type { ProfileInput } from '../types/account';
import ChoiceChip from './ChoiceChip';
import InputField from './InputField';

type Props = {
  value: ProfileInput;
  onChange: (value: ProfileInput) => void;
};

export default function ProfileFields({ value, onChange }: Props) {
  return (
    <>
      <InputField label="Naam" value={value.name} maxLength={100} onChangeText={(name) => onChange({ ...value, name })} />
      <InputField label="Naam van de hoeve" value={value.farmName} maxLength={100} onChangeText={(farmName) => onChange({ ...value, farmName })} />
      <InputField label="Demo-e-mailadres" placeholder="naam@example.test" autoCapitalize="none" keyboardType="email-address"
        value={value.email} maxLength={254} onChangeText={(email) => onChange({ ...value, email })} />
      <InputField label="Gemeente" value={value.location} maxLength={100} onChangeText={(location) => onChange({ ...value, location })} />
      <Text style={styles.label}>Provincie of gewest</Text>
      <View style={styles.choices}>
        {regions.map((region) => (
          <ChoiceChip key={region} label={region} selected={value.region === region} onPress={() => onChange({ ...value, region })} />
        ))}
      </View>
    </>
  );
}

export function validProfile(input: ProfileInput) {
  return Boolean(input.name.trim() && input.farmName.trim() && input.location.trim()
    && demoEmailPattern.test(input.email.trim()) && regions.includes(input.region));
}

const styles = StyleSheet.create({
  label: { fontWeight: '700', fontSize: 16, color: colors.primary },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.small },
});
