import type { ImageSourcePropType } from 'react-native';

import type { AnimalFilters, AnimalPhoto, Breed, Purpose, Sex } from '../types/animal';

export const breeds: Breed[] = ['Holstein', 'Belgisch witblauw', 'Jersey', 'Limousin'];
export const sexes: Sex[] = ['Vrouwelijk', 'Mannelijk'];
export const purposes: Purpose[] = ['Fokkerij', 'Aankoop', 'Verkoop'];
export const distances = [10, 25, 50, 100];

export const purposeDescriptions: Record<Purpose, string> = {
  Fokkerij: 'De eigenaar zoekt een partner voor de fokkerij.',
  Aankoop: 'De eigenaar zoekt een dier zoals dit om te kopen.',
  Verkoop: 'De eigenaar biedt dit dier te koop aan.',
};

export const animalPhotos: { id: AnimalPhoto; label: Breed; source: ImageSourcePropType }[] = [
  { id: 'holstein', label: 'Holstein', source: require('../../assets/animals/holstein.jpg') },
  { id: 'belgian-blue', label: 'Belgisch witblauw', source: require('../../assets/animals/belgian-blue.jpg') },
  { id: 'jersey', label: 'Jersey', source: require('../../assets/animals/jersey.jpg') },
  { id: 'limousin', label: 'Limousin', source: require('../../assets/animals/limousin.jpg') },
];

export const defaultFilters: AnimalFilters = {
  breed: null,
  minAge: null,
  maxAge: null,
  maxDistance: null,
  sex: null,
  purpose: null,
};
