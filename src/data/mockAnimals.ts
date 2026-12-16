import type { Animal, AnimalInput } from '../types/animal';

export const currentOwner = {
  ownerId: 'owner-current',
  farmName: 'Hoeve Groenveld',
  location: 'Leuven',
  distance: 0,
};

export const mockAnimals: Animal[] = [
  {
    id: 'bella', name: 'Bella', breed: 'Holstein', sex: 'Vrouwelijk', age: 3, weight: 720,
    milkYield: 28, health: 'Uitstekend', vaccinated: true, father: 'Delta Atlas', mother: 'Luna 428',
    description: 'Rustige melkkoe met een goede productie. Ze is gewend aan weidegang.',
    photo: 'holstein', ownerId: 'owner-linde', farmName: 'Hoeve De Linde',
    location: 'Bertem', distance: 14, purpose: 'Fokkerij', status: 'active', verified: true,
  },
  {
    id: 'milo', name: 'Milo', breed: 'Belgisch witblauw', sex: 'Mannelijk', age: 4, weight: 940,
    health: 'Goed', vaccinated: true, father: 'Boris 12', mother: 'Roos 41',
    description: 'Kalme stier die gewend is aan een kleine kudde.',
    photo: 'belgian-blue', ownerId: 'owner-berk', farmName: 'De Berkenwei',
    location: 'Holsbeek', distance: 9, purpose: 'Verkoop', status: 'active', verified: true,
  },
  {
    id: 'luna', name: 'Luna', breed: 'Jersey', sex: 'Vrouwelijk', age: 2, weight: 395,
    milkYield: 16, health: 'Goed', vaccinated: true, mother: 'Lien 16',
    description: 'Nieuwsgierige jonge koe met een rustig karakter.',
    photo: 'jersey', ownerId: 'owner-klaver', farmName: 'Klaverhof',
    location: 'Tervuren', distance: 23, purpose: 'Verkoop', status: 'active',
  },
  {
    id: 'nora', name: 'Nora', breed: 'Limousin', sex: 'Vrouwelijk', age: 5, weight: 635,
    health: 'Uitstekend', vaccinated: true, father: 'Ruben 7',
    description: 'De eigenaar zoekt een vergelijkbare koe voor uitbreiding van de kudde.',
    photo: 'limousin', ownerId: 'owner-heide', farmName: 'De Heidehoeve',
    location: 'Diest', distance: 38, purpose: 'Aankoop', status: 'active', verified: true,
  },
  {
    id: 'stella', name: 'Stella', breed: 'Holstein', sex: 'Vrouwelijk', age: 6, weight: 690,
    milkYield: 26, health: 'Goed', vaccinated: true,
    photo: 'holstein', ownerId: 'owner-populier', farmName: 'Het Populierenhof',
    location: 'Lier', distance: 53, purpose: 'Verkoop', status: 'active',
  },
  {
    id: 'emma', name: 'Emma', breed: 'Belgisch witblauw', sex: 'Vrouwelijk', age: 3, weight: 610,
    health: 'Opvolging gepland', vaccinated: false,
    photo: 'belgian-blue', ownerId: 'owner-berk', farmName: 'De Berkenwei',
    location: 'Holsbeek', distance: 9, purpose: 'Fokkerij', status: 'active',
  },
  {
    id: 'finn', name: 'Finn', breed: 'Limousin', sex: 'Mannelijk', age: 2, weight: 710,
    health: 'Goed', vaccinated: true,
    photo: 'limousin', ownerId: 'owner-eik', farmName: 'Het Eikenveld',
    location: 'Aarschot', distance: 19, purpose: 'Verkoop', status: 'active',
  },
  {
    id: 'arthur', name: 'Arthur', breed: 'Jersey', sex: 'Mannelijk', age: 1, weight: 310,
    health: 'Goed', vaccinated: false,
    description: 'De eigenaar zoekt een jonge Jersey-stier zoals op dit profiel.',
    photo: 'jersey', ownerId: 'owner-klaver', farmName: 'Klaverhof',
    location: 'Tervuren', distance: 23, purpose: 'Aankoop', status: 'active',
  },
  {
    id: 'fleur', name: 'Fleur', breed: 'Jersey', sex: 'Vrouwelijk', age: 4, weight: 430,
    milkYield: 21, health: 'Uitstekend', vaccinated: true,
    photo: 'jersey', ownerId: 'owner-vallei', farmName: 'De Valleihoeve',
    location: 'Ninove', distance: 65, purpose: 'Fokkerij', status: 'active', verified: true,
  },
  {
    id: 'oswin', name: 'Oswin', breed: 'Holstein', sex: 'Mannelijk', age: 1, weight: 395,
    health: 'Goed', vaccinated: true,
    photo: 'holstein', ownerId: 'owner-zon', farmName: 'Het Zonneveld',
    location: 'Gent', distance: 88, purpose: 'Verkoop', status: 'active',
  },
  {
    id: 'roos', name: 'Roos', breed: 'Limousin', sex: 'Vrouwelijk', age: 7, weight: 670,
    health: 'Goed', vaccinated: true,
    photo: 'limousin', ownerId: 'owner-heuvel', farmName: 'De Heuvelwei',
    location: 'Ieper', distance: 133, purpose: 'Fokkerij', status: 'active',
  },
  {
    id: 'ida', name: 'Ida', breed: 'Belgisch witblauw', sex: 'Vrouwelijk', age: 2, weight: 510,
    health: 'Goed', vaccinated: true,
    photo: 'belgian-blue', ownerId: 'owner-berk', farmName: 'De Berkenwei',
    location: 'Holsbeek', distance: 9, purpose: 'Verkoop', status: 'draft',
  },
];

function ownExample(id: string, input: AnimalInput): Animal {
  return { id, ...currentOwner, ...input };
}

export const initialOwnAnimals: Animal[] = [
  ownExample('bruno', {
    name: 'Bruno', breed: 'Belgisch witblauw', sex: 'Mannelijk', age: 4, weight: 810,
    health: 'Uitstekend', vaccinated: true, father: 'Oscar 17', mother: 'Mira 5',
    description: 'Sterke, rustige stier met bekende afstamming.',
    photo: 'belgian-blue', purpose: 'Fokkerij', status: 'active',
  }),
  ownExample('max', {
    name: 'Max', breed: 'Limousin', sex: 'Mannelijk', age: 3, weight: 725,
    health: 'Goed', vaccinated: true, photo: 'limousin', purpose: 'Verkoop', status: 'active',
  }),
  ownExample('oscar', {
    name: 'Oscar', breed: 'Holstein', sex: 'Mannelijk', age: 1, weight: 370,
    health: 'Goed', vaccinated: false, photo: 'holstein', purpose: 'Verkoop', status: 'draft',
  }),
];
