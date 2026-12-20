import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Alert } from 'react-native';

import { defaultFilters } from '../data/animalOptions';
import { animalStatistics, matchSummaries, recordReview, visibleAnimals, type FarmData, type ReviewAction } from '../data/farmRules';
import { normalizeEmail, validEmail } from '../data/profileRules';
import { errorMessage } from '../services/errorMessage';
import { loadFarm, saveFarm } from '../services/storageService';
import type { ProfileInput } from '../types/account';
import type { AnimalFilters, AnimalInput, PublicationStatus } from '../types/animal';

const FarmMatchContext = createContext<ReturnType<typeof useFarmData> | null>(null);

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function useFarmData() {
  const [data, setData] = useState<FarmData | null>(null);
  const [userId, setUserId] = useState('');
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [ownStatus, setOwnStatus] = useState<PublicationStatus>('active');
  const current = useRef<FarmData | null>(null);
  const pendingWrite = useRef(Promise.resolve());

  useEffect(() => {
    let active = true;
    setLoadError('');
    loadFarm().then((saved) => {
      if (!active) return;
      current.current = saved;
      setData(saved);
    }).catch((problem) => {
      if (active) setLoadError(errorMessage(problem));
    });
    return () => { active = false; };
  }, [attempt]);

  const change = useCallback((update: (previous: FarmData) => FarmData) => {
    // Each update starts from the last successful write.
    const write = pendingWrite.current.then(async () => {
      const previous = current.current;
      if (!previous) throw new Error('De lokale gegevens zijn nog niet beschikbaar.');
      const next = update(previous);
      if (next === previous) return;
      try {
        await saveFarm(next);
      } catch {
        throw new Error('Lokaal opslaan is mislukt. Probeer opnieuw.');
      }
      current.current = next;
      setData(next);
    });
    pendingWrite.current = write.catch(() => {});
    return write;
  }, []);

  const user = data?.profiles.find((profile) => profile.id === userId);
  const animals = data && user ? visibleAnimals(data, user.id) : [];
  const ownAnimals = animals.filter((animal) => animal.ownerId === userId);
  const unreviewedAnimals = animals.filter((animal) => animal.ownerId !== userId
    && !data?.reviews.some((review) => review.profileId === userId && review.animalId === animal.id));
  const filters = data?.filters[userId] ?? { ...defaultFilters, region: user?.searchRegion ?? null };
  const matches = data && user ? matchSummaries(data, user.id) : [];
  const stats = data ? animalStatistics(data, userId, new Date()) : { receivedInterests: 0, newMatchesThisMonth: 0 };

  function checkedProfile(input: ProfileInput, profiles: FarmData['profiles'], id: string) {
    const email = normalizeEmail(input.email);
    if (!validEmail(email)) throw new Error('Vul een geldig e-mailadres in.');
    if (profiles.some((profile) => profile.id !== id && normalizeEmail(profile.email) === email)) {
      throw new Error('Dit e-mailadres is al in gebruik.');
    }
    return { ...input, email, id, name: input.name.trim(), farmName: input.farmName.trim(), location: input.location.trim() };
  }

  async function login(address: string, password: string) {
    const email = normalizeEmail(address);
    if (!validEmail(email)) throw new Error('Vul een geldig e-mailadres in.');
    if (!password.trim()) throw new Error('Vul je wachtwoord in.');

    let profileId = '';
    await change((previous) => {
      const existing = previous.profiles.find((profile) => normalizeEmail(profile.email) === email);
      if (existing) {
        profileId = existing.id;
        return previous;
      }
      profileId = makeId();
      const profile = {
        id: profileId, email, name: email.split('@')[0].slice(0, 100),
        farmName: 'Mijn hoeve', location: '', region: '', searchRegion: null,
      };
      return { ...previous, profiles: [...previous.profiles, profile] };
    });
    setOwnStatus('active');
    setUserId(profileId);
  }

  function register(input: ProfileInput) {
    return change((previous) => ({
      ...previous,
      profiles: [...previous.profiles, checkedProfile(input, previous.profiles, makeId())],
    }));
  }

  function updateProfile(input: ProfileInput) {
    return change((previous) => {
      const oldProfile = previous.profiles.find((profile) => profile.id === userId);
      if (!oldProfile) throw new Error('Meld je opnieuw aan.');
      const updated = checkedProfile(input, previous.profiles, userId);
      const next = { ...previous, profiles: previous.profiles.map((profile) => profile.id === userId ? updated : profile) };
      if (oldProfile.searchRegion === updated.searchRegion) return next;
      const saved = previous.filters[userId] ?? defaultFilters;
      return { ...next, filters: { ...previous.filters, [userId]: { ...saved, region: updated.searchRegion } } };
    });
  }

  function applyFilters(selected: AnimalFilters) {
    return change((previous) => ({ ...previous, filters: { ...previous.filters, [userId]: selected } }));
  }

  async function addAnimal(input: AnimalInput) {
    await change((previous) => ({
      ...previous, animals: [...previous.animals, { ...input, id: makeId(), ownerId: userId }],
    }));
    setOwnStatus(input.status);
  }

  async function updateAnimal(id: string, input: Partial<AnimalInput>) {
    await change((previous) => {
      if (!previous.animals.some((animal) => animal.id === id && animal.ownerId === userId && !animal.removed)) {
        throw new Error('Dit dier is niet beschikbaar.');
      }
      return { ...previous, animals: previous.animals.map((animal) => animal.id === id ? { ...animal, ...input } : animal) };
    });
    if (input.status) setOwnStatus(input.status);
  }

  function removeAnimal(id: string) {
    return change((previous) => ({
      ...previous,
      animals: previous.animals.map((animal) => animal.id === id && animal.ownerId === userId
        ? { ...animal, removed: true } : animal),
    }));
  }

  async function reviewAnimal(id: string, action: ReviewAction) {
    let recorded = false;
    let newMatch = false;
    await change((previous) => {
      const next = recordReview(previous, userId, id, action, new Date().toISOString());
      recorded = next !== previous;
      newMatch = next.matches.length > previous.matches.length;
      return next;
    });
    if (newMatch) Alert.alert('Nieuwe match!', 'Bekijk je match op het tabblad Matches om een gesprek te starten.');
    return recorded;
  }

  function sendMessage(matchId: string, body: string) {
    return change((previous) => {
      if (!matchSummaries(previous, userId).some((match) => match.id === matchId)) {
        throw new Error('Dit gesprek is niet beschikbaar.');
      }
      const message = {
        id: (previous.messages[previous.messages.length - 1]?.id ?? 0) + 1,
        matchId, senderId: userId, body, sentAt: new Date().toISOString(), read: false,
      };
      return { ...previous, messages: [...previous.messages, message] };
    });
  }

  const markRead = useCallback((matchId: string, through: number) => change((previous) => {
    if (!matchSummaries(previous, userId).some((match) => match.id === matchId)) return previous;
    return {
      ...previous,
      messages: previous.messages.map((message) => message.matchId === matchId && message.id <= through
        && message.senderId !== userId && !message.read ? { ...message, read: true } : message),
    };
  }), [change, userId]);

  return {
    user, login, register, updateProfile, logout: () => setUserId(''),
    loading: !data && !loadError, loadError, retryLoad: () => setAttempt((value) => value + 1),
    animals, ownAnimals, ownStatus, setOwnStatus, unreviewedAnimals, filters, applyFilters,
    addAnimal, updateAnimal, removeAnimal, reviewAnimal, matches, stats, sendMessage, markRead,
    messagesFor: (matchId: string) => matches.some((match) => match.id === matchId)
      ? data?.messages.filter((message) => message.matchId === matchId) ?? [] : [],
  };
}

export function FarmMatchProvider({ children }: { children: ReactNode }) {
  const state = useFarmData();
  return <FarmMatchContext.Provider value={state}>{children}</FarmMatchContext.Provider>;
}

export function useFarmMatch() {
  const context = useContext(FarmMatchContext);
  if (!context) throw new Error('FarmMatchProvider is missing');
  return context;
}
