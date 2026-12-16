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
  milkYield?: number;
  health: string;
  vaccinated: boolean;
  father?: string;
  mother?: string;
  description?: string;
  photo: AnimalPhoto;
  ownerId: string;
  farmName: string;
  location: string;
  distance: number;
  purpose: Purpose;
  status: PublicationStatus;
  verified?: boolean;
};

export type AnimalInput = Omit<Animal, 'id' | 'ownerId' | 'farmName' | 'location' | 'distance' | 'verified'>;

export type AnimalFilters = {
  breed: Breed | null;
  minAge: number | null;
  maxAge: number | null;
  maxDistance: number | null;
  sex: Sex | null;
  purpose: Purpose | null;
};
