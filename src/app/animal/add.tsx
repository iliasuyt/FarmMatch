import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import AnimalForm from '../../components/AnimalForm';
import { useFarmMatch } from '../../context/FarmMatchContext';
import type { AnimalInput, SelectedPhoto } from '../../types/animal';

export default function AddAnimalScreen() {
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { addAnimal } = useFarmMatch();
  const [creationKey] = useState(() => `${Date.now()}-${Math.random().toString(36).slice(2)}`);

  async function save(input: AnimalInput, photos: SelectedPhoto[]) {
    await addAnimal(input, photos, creationKey);
    if (from === 'my-animals' && router.canGoBack()) {
      router.back();
    } else {
      router.replace('/my-animals');
    }
  }

  return <AnimalForm onSave={save} />;
}
