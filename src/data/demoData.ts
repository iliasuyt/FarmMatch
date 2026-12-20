import type { FarmData } from './farmRules';

export const demoCode = 'farmmatch';
export const demoEmails = ['demo-a@example.test', 'demo-b@example.test'];
export const demoEmailPattern = /^[^\s@]+@example\.test$/i;

export const demoData: FarmData = {
  profiles: [
    { id: 'a', name: 'Noor Demo', email: demoEmails[0], farmName: 'Hoeve De Linde',
      location: 'Leuven', region: 'Vlaams-Brabant', searchRegion: null },
    { id: 'b', name: 'Sam Demo', email: demoEmails[1], farmName: 'Hoeve Het Veld',
      location: 'Hasselt', region: 'Limburg', searchRegion: null },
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
  ],
  reviews: [],
  matches: [],
  messages: [],
  filters: {},
};
