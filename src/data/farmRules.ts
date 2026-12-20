import type { Profile } from '../types/account';
import type { Animal, AnimalFilters, OwnedAnimal } from '../types/animal';
import type { Match, MatchSummary, Message } from '../types/conversation';

export type ReviewAction = 'like' | 'skip';
type Review = { profileId: string; animalId: string; action: ReviewAction };

export type FarmData = {
  seedVersion?: number;
  profiles: Profile[];
  animals: OwnedAnimal[];
  reviews: Review[];
  matches: Match[];
  messages: Message[];
  filters: Record<string, AnimalFilters>;
};

export function visibleAnimals(data: FarmData, userId: string): Animal[] {
  return data.animals.flatMap((animal) => {
    if (animal.removed || (animal.status !== 'active' && animal.ownerId !== userId)) return [];
    const owner = data.profiles.find((profile) => profile.id === animal.ownerId);
    if (!owner) return [];
    const { farmName, location, region } = owner;
    return [{ ...animal, farmName, location, region }];
  });
}

export function recordReview(data: FarmData, profileId: string, animalId: string, action: ReviewAction, now: string) {
  const available = (animal: OwnedAnimal) => animal.status === 'active' && !animal.removed;
  const reviewed = data.animals.find((animal) => animal.id === animalId);
  if (!reviewed || !available(reviewed) || reviewed.ownerId === profileId
    || data.reviews.some((review) => review.profileId === profileId && review.animalId === animalId)) {
    return data;
  }

  const next = { ...data, reviews: [...data.reviews, { profileId, animalId, action }] };
  if (action === 'skip') return next;

  const otherId = reviewed.ownerId;
  const matchId = [profileId, otherId].sort().join(':');
  if (data.matches.some((match) => match.id === matchId)) return next;

  const reciprocal = data.animals.find((animal) => animal.ownerId === profileId && available(animal)
    && data.reviews.some((review) => review.profileId === otherId && review.animalId === animal.id && review.action === 'like'));
  if (!reciprocal) return next;

  return {
    ...next,
    matches: [...data.matches, { id: matchId, firstAnimalId: reciprocal.id, secondAnimalId: animalId, createdAt: now }],
  };
}

export function matchSummaries(data: FarmData, userId: string): MatchSummary[] {
  return data.matches.flatMap((match) => {
    const first = data.animals.find((animal) => animal.id === match.firstAnimalId);
    const second = data.animals.find((animal) => animal.id === match.secondAnimalId);
    const other = first?.ownerId === userId ? second : second?.ownerId === userId ? first : undefined;
    const owner = data.profiles.find((profile) => profile.id === other?.ownerId);
    if (!other || !owner) return [];

    const messages = data.messages.filter((message) => message.matchId === match.id);
    const last = messages[messages.length - 1];
    return [{
      id: match.id, farmName: owner.farmName, animalName: other.name, photo: other.photo,
      lastMessage: last?.body ?? null, lastActivity: last?.sentAt ?? match.createdAt,
      unread: messages.filter((message) => message.senderId !== userId && !message.read).length,
    }];
  }).sort((first, second) => second.lastActivity.localeCompare(first.lastActivity));
}

export function animalStatistics(data: FarmData, userId: string, now: Date) {
  const owned = new Set(data.animals.filter((animal) => animal.ownerId === userId
    && animal.status === 'active' && !animal.removed).map((animal) => animal.id));
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return {
    receivedInterests: data.reviews.filter((review) => review.action === 'like' && owned.has(review.animalId)).length,
    newMatchesThisMonth: data.matches.filter((match) => match.id.split(':').includes(userId)
      && new Date(match.createdAt) >= monthStart && new Date(match.createdAt) < nextMonth).length,
  };
}
