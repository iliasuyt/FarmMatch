import { useLocalSearchParams, useRouter } from 'expo-router';

import AnimalForm from '../../../components/AnimalForm';
import EmptyState from '../../../components/EmptyState';
import ScreenContent from '../../../components/ScreenContent';
import { useFarmMatch } from '../../../context/FarmMatchContext';
import type { AnimalInput } from '../../../types/animal';

export default function EditAnimalScreen() {
  const router = useRouter();
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();
  const { ownAnimals, updateAnimal } = useFarmMatch();
  const animal = ownAnimals.find((item) => item.id === id);

  async function save(input: AnimalInput) {
    await updateAnimal(id, input);
    if (from === 'my-animals' && router.canGoBack()) {
      router.back();
    } else {
      router.replace('/my-animals');
    }
  }

  if (!animal) {
    return (
      <ScreenContent bottomSafeArea>
        <EmptyState
          icon={{ android: 'agriculture', ios: 'house' }}
          title="Dier niet beschikbaar."
          description="Je kunt alleen je eigen dieren bewerken."
        />
      </ScreenContent>
    );
  }

  return <AnimalForm key={animal.id} animal={animal} onSave={save} />;
}
