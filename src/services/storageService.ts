import AsyncStorage from '@react-native-async-storage/async-storage';

import type { AnimalFilters } from '../types/animal';

let pendingWrite = Promise.resolve();

export async function loadFilters(userId: string): Promise<AnimalFilters | null> {
  await pendingWrite;
  const value = await AsyncStorage.getItem(`farmmatch:filters:${userId}`);
  return value === null ? null : JSON.parse(value);
}

export function saveFilters(userId: string, filters: AnimalFilters) {
  const write = pendingWrite.then(() =>
    AsyncStorage.setItem(`farmmatch:filters:${userId}`, JSON.stringify(filters))
  );
  pendingWrite = write.catch(() => {});
  return write;
}
