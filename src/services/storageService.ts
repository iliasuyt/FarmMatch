import AsyncStorage from '@react-native-async-storage/async-storage';

import { addMissingDemoData, demoData } from '../data/demoData';
import type { FarmData } from '../data/farmRules';

const key = 'farmmatch:local:v1';

export async function loadFarm(): Promise<FarmData> {
  const stored = await AsyncStorage.getItem(key);
  if (stored === null) {
    await saveFarm(demoData);
    return demoData;
  }

  const data = JSON.parse(stored) as FarmData | null;
  if (!data || !Array.isArray(data.profiles) || !Array.isArray(data.animals)
    || !Array.isArray(data.reviews) || !Array.isArray(data.matches) || !Array.isArray(data.messages)
    || !data.filters || typeof data.filters !== 'object' || Array.isArray(data.filters)) {
    throw new Error('De bewaarde FarmMatch-gegevens zijn onleesbaar.');
  }
  const updated = addMissingDemoData(data);
  if (updated !== data) await saveFarm(updated);
  return updated;
}

export async function saveFarm(data: FarmData) {
  await AsyncStorage.setItem(key, JSON.stringify(data));
}
