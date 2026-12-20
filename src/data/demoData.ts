import type { OwnedAnimal } from '../types/animal';
import { animalPhotos } from './animalOptions';
import type { FarmData } from './farmRules';

// Owner, ID, name, breed, sex, age, weight, purpose and vaccination.
const rows = [
  ['a', 'ada', 'Ada', 'Belgisch witblauw', 'Vrouwelijk', 3, 565, 'Fokkerij', false],
  ['a', 'bieke', 'Bieke', 'Holstein', 'Vrouwelijk', 4, 630, 'Verkoop', true],
  ['a', 'cleo', 'Cleo', 'Jersey', 'Vrouwelijk', 2, 375, 'Verkoop', true],
  ['a', 'dorus', 'Dorus', 'Limousin', 'Mannelijk', 5, 780, 'Aankoop', true],
  ['a', 'eline', 'Eline', 'Holstein', 'Vrouwelijk', 6, 675, 'Fokkerij', true],
  ['a', 'fien', 'Fien', 'Jersey', 'Vrouwelijk', 1.5, 310, 'Aankoop', false],
  ['a', 'gijs', 'Gijs', 'Belgisch witblauw', 'Mannelijk', 4, 840, 'Fokkerij', true],
  ['a', 'heide', 'Heide', 'Limousin', 'Vrouwelijk', 7, 645, 'Verkoop', true],
  ['a', 'iris', 'Iris', 'Holstein', 'Vrouwelijk', 2.5, 545, 'Aankoop', true],
  ['b', 'janne', 'Janne', 'Jersey', 'Vrouwelijk', 3, 390, 'Aankoop', true],
  ['b', 'kasper', 'Kasper', 'Limousin', 'Mannelijk', 4, 760, 'Fokkerij', false],
  ['b', 'linde', 'Linde', 'Holstein', 'Vrouwelijk', 6, 680, 'Verkoop', true],
  ['b', 'mira', 'Mira', 'Holstein', 'Vrouwelijk', 4, 610, 'Fokkerij', true],
  ['b', 'nestor', 'Nestor', 'Belgisch witblauw', 'Mannelijk', 5, 890, 'Verkoop', true],
  ['b', 'opal', 'Opaal', 'Limousin', 'Vrouwelijk', 2, 550, 'Verkoop', true],
  ['b', 'parel', 'Parel', 'Jersey', 'Vrouwelijk', 7, 422, 'Fokkerij', false],
  ['b', 'quinten', 'Quinten', 'Belgisch witblauw', 'Mannelijk', 2.5, 660, 'Aankoop', true],
  ['b', 'rika', 'Rika', 'Limousin', 'Vrouwelijk', 1.5, 420, 'Aankoop', true],
  ['c', 'sofie', 'Sofie', 'Jersey', 'Vrouwelijk', 4, 410, 'Fokkerij', true],
  ['c', 'timo', 'Timo', 'Belgisch witblauw', 'Mannelijk', 3, 720, 'Verkoop', true],
  ['d', 'viooltje', 'Viooltje', 'Holstein', 'Vrouwelijk', 2, 540, 'Verkoop', false],
  ['d', 'wout', 'Wout', 'Limousin', 'Mannelijk', 6, 850, 'Aankoop', true],
] as const;

const extraAnimals: OwnedAnimal[] = rows.map(([ownerId, id, name, breed, sex, age, weight, purpose, vaccinated]) => ({
  id: `demo-${id}`, ownerId, name, breed, sex, age, weight,
  purpose, vaccinated, health: 'Goed', photo: animalPhotos.find((photo) => photo.label === breed)?.id ?? 'holstein', status: 'active',
}));

const seedVersion = 2;

export const demoData: FarmData = {
  seedVersion,
  profiles: [
    { id: 'a', name: 'Noor Demo', email: 'demo-a@example.test', farmName: 'Hoeve De Linde',
      location: 'Leuven', region: 'Vlaams-Brabant', searchRegion: null },
    { id: 'b', name: 'Sam Demo', email: 'demo-b@example.test', farmName: 'Hoeve Het Veld',
      location: 'Hasselt', region: 'Limburg', searchRegion: null },
    { id: 'c', name: 'Ellis', email: 'contact@wilgenhof.example', farmName: 'Het Wilgenhof',
      location: 'Geel', region: 'Antwerpen', searchRegion: null },
    { id: 'd', name: 'Robin', email: 'contact@beekhoeve.example', farmName: 'De Beekhoeve',
      location: 'Tielt', region: 'West-Vlaanderen', searchRegion: null },
  ],
  animals: [
    { id: 'bruno', ownerId: 'a', name: 'Bruno', breed: 'Belgisch witblauw', sex: 'Mannelijk',
      age: 3, weight: 720, health: 'Goed', vaccinated: true, photo: 'belgian-blue', purpose: 'Fokkerij', status: 'active' },
    { id: 'luna', ownerId: 'a', name: 'Luna', breed: 'Jersey', sex: 'Vrouwelijk',
      age: 2, weight: 380, health: 'Goed', vaccinated: true, photo: 'jersey', purpose: 'Verkoop', status: 'active' },
    { id: 'bella', ownerId: 'b', name: 'Bella', breed: 'Holstein', sex: 'Vrouwelijk',
      age: 4, weight: 650, milkYield: 26, health: 'Goed', vaccinated: true, photo: 'holstein', purpose: 'Fokkerij', status: 'active' },
    { id: 'flora', ownerId: 'b', name: 'Flora', breed: 'Limousin', sex: 'Vrouwelijk',
      age: 5, weight: 610, health: 'Goed', vaccinated: true, photo: 'limousin', purpose: 'Aankoop', status: 'active' },
    { id: 'roos', ownerId: 'b', name: 'Roos', breed: 'Jersey', sex: 'Vrouwelijk',
      age: 1, weight: 270, health: 'Goed', vaccinated: false, photo: 'jersey', purpose: 'Verkoop', status: 'draft' },
    ...extraAnimals,
  ],
  reviews: [
    { profileId: 'a', animalId: 'demo-mira', action: 'like' },
    { profileId: 'b', animalId: 'demo-ada', action: 'like' },
  ],
  matches: [{ id: 'a:b', firstAnimalId: 'demo-ada', secondAnimalId: 'demo-mira', createdAt: '2026-12-01T10:00:00Z' }],
  messages: [
    { id: 1, matchId: 'a:b', senderId: 'a', body: 'Hallo, bedankt voor je interesse! Kunnen we deze week kennismaken?', sentAt: '2026-12-01T10:05:00Z', read: true },
    { id: 2, matchId: 'a:b', senderId: 'b', body: 'Zeker, zaterdagvoormiddag past voor mij. Zullen we dan afspreken?', sentAt: '2026-12-01T10:10:00Z', read: false },
  ],
  filters: {},
};

export function addMissingDemoData(data: FarmData): FarmData {
  if ((data.seedVersion ?? 1) >= seedVersion) return data;

  const profiles = [...data.profiles];
  const owners = new Map<string, string>();
  for (const profile of demoData.profiles) {
    const existing = profiles.find((item) => item.id === profile.id)
      ?? profiles.find((item) => item.email.trim().toLowerCase() === profile.email);
    if (!existing) profiles.push(profile);
    owners.set(profile.id, existing?.id ?? profile.id);
  }

  const animals = [...data.animals, ...demoData.animals
    .filter((animal) => !data.animals.some((item) => item.id === animal.id))
    .map((animal) => ({ ...animal, ownerId: owners.get(animal.ownerId) ?? animal.ownerId }))];
  const matchSeed = demoData.matches[0];
  const matchId = [owners.get('a'), owners.get('b')].sort().join(':');
  const existingMatch = data.matches.find((match) => match.id === matchId);
  const match = existingMatch ?? { ...matchSeed, id: matchId };
  const reviews = existingMatch ? data.reviews : [...data.reviews, ...demoData.reviews
    .map((review) => ({ ...review, profileId: owners.get(review.profileId) ?? review.profileId }))
    .filter((review) => !data.reviews.some((item) => item.profileId === review.profileId && item.animalId === review.animalId))];
  const messages = [...data.messages];
  if (!messages.some((message) => message.matchId === matchId)) {
    let lastId = messages.at(-1)?.id ?? 0;
    for (const message of demoData.messages) {
      messages.push({
        ...message, id: ++lastId, matchId, senderId: owners.get(message.senderId) ?? message.senderId,
        sentAt: message.sentAt < match.createdAt ? match.createdAt : message.sentAt,
      });
    }
  }
  return {
    ...data, seedVersion, profiles, animals, reviews, messages,
    matches: existingMatch ? data.matches : [...data.matches, match],
  };
}
