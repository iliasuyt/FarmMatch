export type Breed = 'Holstein' | 'Belgisch witblauw' | 'Jersey' | 'Limousin';
export type Sex = 'Vrouwelijk' | 'Mannelijk';
export type Purpose = 'Fokkerij' | 'Aankoop' | 'Verkoop';
export type PublicationStatus = 'active' | 'draft';
export type AnimalPhoto = 'holstein' | 'belgian-blue' | 'jersey' | 'limousin';

export type Animal = {
  id: string;
  name: string;
  breed: Breed;
  sex: Sex;
  age: number;
  weight: number;
  milkYield?: number | null;
  health: string;
  vaccinated: boolean;
  father?: string | null;
  mother?: string | null;
  description?: string | null;
  photo: AnimalPhoto;
  photoIds: string[];
  ownerId: string;
  farmName: string;
  location: string;
  region: string;
  purpose: Purpose;
  status: PublicationStatus;
};

export type AnimalInput = Omit<Animal, 'id' | 'ownerId' | 'farmName' | 'location' | 'region' | 'photoIds'>;

export type SelectedPhoto = { id: string } | { uri: string; type: string };

export type AnimalFilters = {
  breed: Breed | null;
  minAge: number | null;
  maxAge: number | null;
  region: string | null;
  sex: Sex | null;
  purpose: Purpose | null;
};
