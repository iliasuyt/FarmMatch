import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Alert } from 'react-native';

import { defaultFilters } from '../data/animalOptions';
import { errorMessage } from '../services/api';
import { loadFilters, saveFilters } from '../services/storageService';
import type { Animal, AnimalFilters, AnimalInput, PublicationStatus, SelectedPhoto } from '../types/animal';
import { useAuth } from './AuthContext';

type FarmMatchContextValue = {
  ownAnimals: Animal[];
  unreviewedAnimals: Animal[];
  filters: AnimalFilters;
  loading: boolean;
  loadError: string;
  reload: () => void;
  ownStatus: PublicationStatus;
  setOwnStatus: (status: PublicationStatus) => void;
  reviewAnimal: (id: string, action: 'like' | 'skip') => Promise<boolean>;
  applyFilters: (filters: AnimalFilters) => void;
  addAnimal: (input: AnimalInput, photos: SelectedPhoto[], creationKey: string) => Promise<void>;
  updateAnimal: (id: string, input: AnimalInput, photos: SelectedPhoto[]) => Promise<void>;
  removeAnimal: (id: string) => Promise<void>;
};

const FarmMatchContext = createContext<FarmMatchContextValue | null>(null);

function animalFormData(input: AnimalInput, photos: SelectedPhoto[]) {
  const body = new FormData();
  body.append('animal', JSON.stringify(input));
  body.append('photoOrder', photos.map((photo) => 'id' in photo ? photo.id : 'new').join(','));
  for (const photo of photos) {
    if ('uri' in photo) {
      // React Native FormData reads a local file from its URI.
      body.append('photos', { ...photo, name: photo.type === 'image/png' ? 'photo.png' : 'photo.jpg' } as unknown as Blob);
    }
  }
  return body;
}

export function FarmMatchProvider({ children }: { children: ReactNode }) {
  const { user, request } = useAuth();
  const [ownAnimals, setOwnAnimals] = useState<Animal[]>([]);
  const [unreviewedAnimals, setUnreviewedAnimals] = useState<Animal[]>([]);
  const [filters, setFilters] = useState({ ...defaultFilters, region: user?.searchRegion ?? null });
  const [filtersLoaded, setFiltersLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [ownStatus, setOwnStatus] = useState<PublicationStatus>('active');
  const userId = user?.id;
  const reviewedIds = useRef(new Set<string>());

  useEffect(() => {
    if (!userId) return;
    let active = true;
    loadFilters(userId).then((saved) => {
      if (active && saved) setFilters(saved);
    }).catch(() => {
      if (active) Alert.alert('Zoekfilters', 'Je lokale zoekfilters konden niet worden geladen.');
    }).finally(() => {
      if (active) setFiltersLoaded(true);
    });
    return () => { active = false; };
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    setLoading(true);
    setLoadError('');

    Promise.all([request<Animal[]>('/animals'), request<Animal[]>('/animals/mine')])
      .then(([discover, own]) => {
        if (active) {
          setUnreviewedAnimals(discover);
          setOwnAnimals(own);
        }
      })
      .catch((error) => { if (active) setLoadError(errorMessage(error)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [request, userId, attempt]);

  function applyFilters(next: AnimalFilters) {
    setFilters(next);
    if (userId) {
      void saveFilters(userId, next).catch(() => {
        Alert.alert('Zoekfilters', 'Je filters zijn toegepast. Lokaal bewaren is mislukt.');
      });
    }
  }

  async function reviewAnimal(id: string, action: 'like' | 'skip') {
    if (reviewedIds.current.has(id) || !unreviewedAnimals.some((animal) => animal.id === id)) return false;
    reviewedIds.current.add(id);
    try {
      const result = await request<{ newMatch: boolean }>(`/animals/${encodeURIComponent(id)}/reviews`, {
        method: 'POST', body: { action },
      });
      setUnreviewedAnimals((animals) => animals.filter((animal) => animal.id !== id));
      if (result.newMatch) {
        Alert.alert('Nieuwe match!', 'Bekijk je match op het tabblad Matches om een gesprek te starten.');
      }
      return true;
    } catch (problem) {
      reviewedIds.current.delete(id);
      throw problem;
    }
  }

  async function addAnimal(input: AnimalInput, photos: SelectedPhoto[], creationKey: string) {
    const body = animalFormData(input, photos);
    body.append('creationKey', creationKey);
    const animal = await request<Animal>('/animals', { method: 'POST', body });
    setOwnAnimals((animals) => animals.some(({ id }) => id === animal.id)
      ? animals.map((item) => item.id === animal.id ? animal : item)
      : [...animals, animal]);
    setOwnStatus(animal.status);
  }

  async function updateAnimal(id: string, input: AnimalInput, photos: SelectedPhoto[]) {
    const updated = await request<Animal>(`/animals/${encodeURIComponent(id)}`, {
      method: 'PUT', body: animalFormData(input, photos),
    });
    setOwnAnimals((animals) => animals.map((animal) => animal.id === id ? updated : animal));
    setOwnStatus(updated.status);
  }

  async function removeAnimal(id: string) {
    await request<void>(`/animals/${encodeURIComponent(id)}`, { method: 'DELETE' });
    setOwnAnimals((animals) => animals.filter((animal) => animal.id !== id));
  }

  return (
    <FarmMatchContext.Provider value={{
      ownAnimals, unreviewedAnimals, filters, loading: loading || !filtersLoaded, loadError,
      reload: () => setAttempt((value) => value + 1), ownStatus, setOwnStatus,
      reviewAnimal, applyFilters, addAnimal, updateAnimal, removeAnimal,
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
