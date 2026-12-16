import type { AnimalPhoto } from './animal';

export type Match = {
  id: string;
  farmName: string;
  animalName: string;
  photo: AnimalPhoto;
  coverPhotoId?: string | null;
  lastMessage: string | null;
  lastActivity: string;
  unread: number;
};

export type Message = {
  id: number;
  senderId: string;
  body: string;
  sentAt: string;
};
