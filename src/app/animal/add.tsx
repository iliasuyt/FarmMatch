import { useLocalSearchParams, useRouter } from 'expo-router';

import AnimalForm from '../../components/AnimalForm';
import { useFarmMatch } from '../../context/FarmMatchContext';
import type { AnimalInput } from '../../types/animal';

export default function AddAnimalScreen() {
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { addAnimal } = useFarmMatch();

  async function save(input: AnimalInput) {
    await addAnimal(input);
    if (from === 'my-animals' && router.canGoBack()) {
      router.back();
    } else {
      router.replace('/my-animals');
    }
  }

  return <AnimalForm onSave={save} />;
}
