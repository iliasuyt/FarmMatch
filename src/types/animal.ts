export type Breed = 'Holstein' | 'Belgisch witblauw' | 'Jersey' | 'Limousin';
export type Sex = 'Vrouwelijk' | 'Mannelijk';
export type Purpose = 'Fokkerij' | 'Aankoop' | 'Verkoop';
export type PublicationStatus = 'active' | 'draft';
export type AnimalPhoto = 'holstein' | 'belgian-blue' | 'jersey' | 'limousin';

export type AnimalInput = {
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
  purpose: Purpose;
  status: PublicationStatus;
};

export type OwnedAnimal = AnimalInput & { id: string; ownerId: string; removed?: boolean };
export type Animal = OwnedAnimal & { farmName: string; location: string; region: string };

export type AnimalFilters = {
  breed: Breed | null;
  minAge: number | null;
  maxAge: number | null;
  region: string | null;
  sex: Sex | null;
  purpose: Purpose | null;
};
