import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import type { ImageURISource } from 'react-native';

import { ApiError, animalPhotoSource, apiRequest, type RequestOptions } from '../services/api';
import type { Profile, ProfileInput, Session } from '../types/account';

type AuthValue = {
  user: Profile | null;
  login: (email: string, password: string) => Promise<void>;
  register: (profile: ProfileInput, password: string) => Promise<void>;
  updateProfile: (profile: ProfileInput) => Promise<Profile>;
  logout: () => void;
  request: <T>(path: string, options?: RequestOptions) => Promise<T>;
  photoSource: (id: string) => ImageURISource | undefined;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<(Session & { imageSession: string }) | null>(null);
  const token = session?.token;

  const request = useCallback(async <T,>(path: string, options?: RequestOptions) => {
    try {
      return await apiRequest<T>(path, token, options);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setSession((current) => current?.token === token ? null : current);
      }
      throw error;
    }
  }, [token]);

  async function login(email: string, password: string) {
    const result = await apiRequest<Session>('/auth/login', undefined, { method: 'POST', body: { email, password } });
    // Native image cache entries must not be shared between sessions.
    setSession({ ...result, imageSession: `${Date.now()}-${Math.random().toString(36).slice(2)}` });
  }

  async function register(profile: ProfileInput, password: string) {
    await apiRequest<Profile>('/auth/register', undefined, { method: 'POST', body: { profile, password } });
  }

  async function updateProfile(profile: ProfileInput) {
    const user = await request<Profile>('/me', { method: 'PUT', body: profile });
    setSession((current) => current && current.token === token ? { ...current, user } : current);
    return user;
  }

  function logout() {
    setSession(null);
    // Drop the local session even when the server is unreachable.
    void apiRequest<void>('/auth/logout', token, { method: 'POST' }).catch(() => {});
  }

  return (
    <AuthContext.Provider value={{
      user: session?.user ?? null, login, register, updateProfile, logout, request,
      photoSource: (id) => session ? animalPhotoSource(id, session.token, session.imageSession) : undefined,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('AuthProvider is missing');
  }
  return context;
}
