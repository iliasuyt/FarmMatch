import { currentOwner } from './mockAnimals';
import type { Animal, AnimalFilters } from '../types/animal';

export function getUnreviewedAnimals(animals: Animal[], likedIds: string[], skippedIds: string[]) {
  return animals.filter((animal) =>
    animal.ownerId !== currentOwner.ownerId
    && animal.status === 'active'
    && !likedIds.includes(animal.id)
    && !skippedIds.includes(animal.id)
  );
}

export function filterAnimals(animals: Animal[], filters: AnimalFilters) {
  return animals.filter((animal) =>
    (filters.breed === null || animal.breed === filters.breed)
    && (filters.minAge === null || animal.age >= filters.minAge)
    && (filters.maxAge === null || animal.age <= filters.maxAge)
    && (filters.maxDistance === null || animal.distance <= filters.maxDistance)
    && (filters.sex === null || animal.sex === filters.sex)
    && (filters.purpose === null || animal.purpose === filters.purpose)
  );
}

export function parseAnimalNumber(text: string) {
  const value = text.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(value)) {
    return null;
  }
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}
