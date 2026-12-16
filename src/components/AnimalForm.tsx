import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, Switch, Text, View } from 'react-native';

import { colors, radius, spacing } from '../constants/theme';
import { animalPhotos, breeds, purposeDescriptions, purposes, sexes } from '../data/animalOptions';
import { parseAnimalNumber } from '../data/animalRules';
import { errorMessage } from '../services/api';
import type { Animal, AnimalInput, Breed, SelectedPhoto } from '../types/animal';
import ActionButton from './ActionButton';
import AnimalImage from './AnimalImage';
import AnimalPhotoPicker from './AnimalPhotoPicker';
import ChoiceChip from './ChoiceChip';
import InputField from './InputField';
import ScreenContent from './ScreenContent';

type AnimalFormProps = {
  animal?: Animal;
  onSave: (animal: AnimalInput, photos: SelectedPhoto[]) => Promise<void>;
};

export default function AnimalForm({ animal, onSave }: AnimalFormProps) {
  const [values, setValues] = useState({
    name: animal?.name ?? '',
    breed: animal?.breed ?? breeds[0],
    sex: animal?.sex ?? sexes[0],
    age: animal?.age.toString() ?? '',
    weight: animal?.weight.toString() ?? '',
    milkYield: animal?.milkYield?.toString() ?? '',
    health: animal?.health ?? '',
    vaccinated: animal?.vaccinated ?? false,
    father: animal?.father ?? '',
    mother: animal?.mother ?? '',
    description: animal?.description ?? '',
    purpose: animal?.purpose ?? purposes[0],
    status: animal?.status ?? 'draft',
    photo: animal?.photo ?? animalPhotos[0].id,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const savingRequest = useRef(false);
  const [photos, setPhotos] = useState<SelectedPhoto[]>((animal?.photoIds ?? []).map((id) => ({ id })));
  const [pickedPhoto, setPickedPhoto] = useState(Boolean(animal));
  const selectedPhoto = animalPhotos.find((photo) => photo.id === values.photo) ?? animalPhotos[0];

  function chooseBreed(breed: Breed) {
    const defaultPhoto = animalPhotos.find((photo) => photo.label === breed);
    setValues({
      ...values,
      breed,
      photo: pickedPhoto ? values.photo : (defaultPhoto?.id ?? values.photo),
    });
  }

  async function save() {
    if (savingRequest.current) {
      return;
    }

    const name = values.name.trim();
    const age = parseAnimalNumber(values.age);
    const weight = parseAnimalNumber(values.weight);
    const health = values.health.trim();
    const hasMilkYield = values.sex === 'Vrouwelijk' && values.milkYield.trim() !== '';
    const milkYield = hasMilkYield ? parseAnimalNumber(values.milkYield) : null;

    if (!name) {
      setError('Vul de naam van het dier in.');
    } else if (!breeds.includes(values.breed) || !sexes.includes(values.sex)) {
      setError('Kies een geldig ras en geslacht.');
    } else if (age === null) {
      setError('Vul een geldige leeftijd in. Gebruik 0 of een positief getal.');
    } else if (weight === null || weight === 0) {
      setError('Vul een gewicht groter dan 0 kg in.');
    } else if (hasMilkYield && milkYield === null) {
      setError('Vul een geldige melkproductie in, of laat het veld leeg.');
    } else if (!health) {
      setError('Vul de gezondheidsstatus in.');
    } else {
      setError('');
      savingRequest.current = true;
      setSaving(true);
      Keyboard.dismiss();
      try {
        await onSave({
          ...values,
          name,
          age,
          weight,
          milkYield: milkYield ?? undefined,
          health,
          father: values.father.trim() || undefined,
          mother: values.mother.trim() || undefined,
          description: values.description.trim() || undefined,
        }, photos);
      } catch (problem) {
        setError(errorMessage(problem));
      } finally {
        savingRequest.current = false;
        setSaving(false);
      }
    }
  }

  return (
    <ScreenContent bottomSafeArea>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.title}>Basisgegevens</Text>
        <Text style={styles.help}>Velden met * zijn verplicht.</Text>
        <InputField label="Naam *" value={values.name} onChangeText={(name) => setValues({ ...values, name })} maxLength={70} />
        <Text style={styles.label}>Ras *</Text>
        <View style={styles.choices}>
          {breeds.map((breed) => (
            <ChoiceChip key={breed} label={breed} selected={values.breed === breed} onPress={() => chooseBreed(breed)} />
          ))}
        </View>
        <Text style={styles.label}>Geslacht *</Text>
        <View style={styles.choices}>
          {sexes.map((sex) => (
            <ChoiceChip
              key={sex}
              label={sex}
              selected={values.sex === sex}
              onPress={() => setValues({ ...values, sex, milkYield: sex === 'Mannelijk' ? '' : values.milkYield })}
            />
          ))}
        </View>
        <View style={styles.choices}>
          <View style={styles.number}>
            <InputField label="Leeftijd in jaren *" value={values.age} onChangeText={(age) => setValues({ ...values, age })} keyboardType="decimal-pad" maxLength={10} />
          </View>
          <View style={styles.number}>
            <InputField label="Gewicht in kg *" value={values.weight} onChangeText={(weight) => setValues({ ...values, weight })} keyboardType="decimal-pad" maxLength={10} />
          </View>
        </View>
        {values.sex === 'Vrouwelijk' && (
          <InputField
            label="Melkproductie in liter per dag"
            value={values.milkYield}
            onChangeText={(milkYield) => setValues({ ...values, milkYield })}
            keyboardType="decimal-pad"
            maxLength={10}
          />
        )}
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.title}>Gezondheid en afstamming</Text>
        <InputField label="Gezondheidsstatus *" value={values.health} onChangeText={(health) => setValues({ ...values, health })} maxLength={100} />
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Vaccinaties in orde</Text>
          <Switch
            accessibilityLabel="Vaccinaties in orde"
            value={values.vaccinated}
            onValueChange={(vaccinated) => setValues({ ...values, vaccinated })}
            trackColor={{ true: colors.sage }}
          />
        </View>
        <InputField label="Vader" value={values.father} onChangeText={(father) => setValues({ ...values, father })} maxLength={80} />
        <InputField label="Moeder" value={values.mother} onChangeText={(mother) => setValues({ ...values, mother })} maxLength={80} />
        <InputField
          label="Beschrijving"
          value={values.description}
          onChangeText={(description) => setValues({ ...values, description })}
          multiline
          maxLength={500}
        />
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.title}>Afbeeldingen</Text>
        <AnimalPhotoPicker fallback={values.photo} photos={photos} onChange={setPhotos} disabled={saving} />
        {photos.length === 0 && (
          <>
            <Text style={styles.label}>Standaardillustratie</Text>
            <AnimalImage photo={values.photo} style={styles.preview} label={`Gekozen illustratie: ${selectedPhoto.label}`} />
            <View style={styles.choices}>
              {animalPhotos.map((photo) => (
                <ChoiceChip
                  key={photo.id}
                  label={`Afbeelding ${photo.label}`}
                  selected={values.photo === photo.id}
                  onPress={() => {
                    setPickedPhoto(true);
                    setValues({ ...values, photo: photo.id });
                  }}
                />
              ))}
            </View>
          </>
        )}
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.title}>Publicatie</Text>
        <Text style={styles.label}>Doel *</Text>
        <View style={styles.choices}>
          {purposes.map((purpose) => (
            <ChoiceChip
              key={purpose}
              label={purpose}
              selected={values.purpose === purpose}
              onPress={() => setValues({ ...values, purpose })}
            />
          ))}
        </View>
        <Text style={styles.help}>{purposeDescriptions[values.purpose]}</Text>
        <Text style={styles.label}>Publicatiestatus *</Text>
        <View style={styles.choices}>
          <ChoiceChip label="Concept" selected={values.status === 'draft'} onPress={() => setValues({ ...values, status: 'draft' })} />
          <ChoiceChip label="Actief" selected={values.status === 'active'} onPress={() => setValues({ ...values, status: 'active' })} />
        </View>
      </View>
      {Boolean(error) && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
      <ActionButton label={animal ? 'Wijzigingen opslaan' : 'Dier opslaan'} onPress={save} disabled={saving} />
    </ScreenContent>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.medium, backgroundColor: colors.surface, borderRadius: radius.large,
    borderWidth: 1, borderColor: colors.border, padding: spacing.medium,
  },
  title: { color: colors.primary, fontSize: 20, fontWeight: '700' },
  label: { color: colors.primary, fontSize: 15, fontWeight: '700' },
  help: { color: colors.secondaryText, fontSize: 15 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.small },
  number: { flexBasis: 126, flexGrow: 1 },
  switchRow: {
    minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.small,
  },
  switchLabel: { color: colors.primary, fontSize: 15, fontWeight: '700', flexShrink: 1 },
  preview: {
    alignSelf: 'center', width: '100%', maxWidth: 216, height: 140,
    borderRadius: radius.small, backgroundColor: colors.accent, overlayColor: colors.surface,
  },
  error: {
    color: colors.primary, fontSize: 16, fontWeight: '700', backgroundColor: colors.accent,
    borderRadius: radius.small, padding: spacing.medium,
  },
});
