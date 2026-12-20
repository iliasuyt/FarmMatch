import type { AnimalPhoto } from './animal';

export type Match = {
  id: string;
  firstAnimalId: string;
  secondAnimalId: string;
  createdAt: string;
};

export type MatchSummary = {
  id: string;
  farmName: string;
  animalName: string;
  photo: AnimalPhoto;
  lastMessage: string | null;
  lastActivity: string;
  unread: number;
};

export type Message = {
  id: number;
  matchId: string;
  senderId: string;
  body: string;
  sentAt: string;
  read: boolean;
};
