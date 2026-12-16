import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

import { ApiError, apiRequest, type RequestOptions } from '../services/api';
import type { Profile, ProfileInput, Session } from '../types/account';

type AuthValue = {
  user: Profile | null;
  login: (email: string, password: string) => Promise<void>;
  register: (profile: ProfileInput, password: string) => Promise<void>;
  updateProfile: (profile: ProfileInput) => Promise<Profile>;
  logout: () => void;
  request: <T>(path: string, options?: RequestOptions) => Promise<T>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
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
    setSession(result);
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
    <AuthContext.Provider value={{ user: session?.user ?? null, login, register, updateProfile, logout, request }}>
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
