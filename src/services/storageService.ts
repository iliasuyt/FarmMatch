import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Animal, AnimalFilters } from '../types/animal';

export type FarmMatchData = {
  ownAnimals: Animal[];
  filters: AnimalFilters;
  likedIds: string[];
  skippedIds: string[];
};

const storageKey = 'farmmatch:data';
let pendingWrite = Promise.resolve();

export async function loadFarmMatch(): Promise<FarmMatchData | null> {
  await pendingWrite;
  const value = await AsyncStorage.getItem(storageKey);
  if (value === null) {
    return null;
  }
  const data = JSON.parse(value) as FarmMatchData | null;
  if (
    !data || !Array.isArray(data.ownAnimals) || !data.filters
    || !Array.isArray(data.likedIds) || !Array.isArray(data.skippedIds)
  ) {
    throw new Error('Invalid FarmMatch data');
  }
  return data;
}

export async function saveFarmMatch(data: FarmMatchData) {
  // Wait for earlier saves so that a slower write cannot overwrite newer data.
  const value = JSON.stringify(data);
  const write = pendingWrite.then(() => AsyncStorage.setItem(storageKey, value));
  pendingWrite = write.catch(() => {});
  await write;
}
