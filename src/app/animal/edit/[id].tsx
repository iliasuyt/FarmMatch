import { useLocalSearchParams, useRouter } from 'expo-router';

import AnimalForm from '../../../components/AnimalForm';
import EmptyState from '../../../components/EmptyState';
import RequestStatus from '../../../components/RequestStatus';
import ScreenContent from '../../../components/ScreenContent';
import { useFarmMatch } from '../../../context/FarmMatchContext';
import type { AnimalInput, SelectedPhoto } from '../../../types/animal';

export default function EditAnimalScreen() {
  const router = useRouter();
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();
  const { ownAnimals, updateAnimal, loading, loadError, reload } = useFarmMatch();
  const animal = ownAnimals.find((item) => item.id === id);

  async function save(input: AnimalInput, photos: SelectedPhoto[]) {
    await updateAnimal(id, input, photos);
    if (from === 'my-animals' && router.canGoBack()) {
      router.back();
    } else {
      router.replace('/my-animals');
    }
  }

  if (loading || loadError) {
    return <ScreenContent bottomSafeArea><RequestStatus loading={loading} error={loadError} onRetry={reload} /></ScreenContent>;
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
