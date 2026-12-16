import { Platform } from 'react-native';

const localHost = Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1';
const apiUrl = (process.env.EXPO_PUBLIC_API_URL || `http://${localHost}:8080/api`).replace(/\/+$/, '');

export type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: object;
};

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function apiRequest<T>(path: string, token?: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (options.body) {
    headers['Content-Type'] = 'application/json';
  }

  let response: Response;
  try {
    response = await fetch(apiUrl + path, {
      method: options.method ?? 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error('Geen verbinding met de FarmMatch-server. Probeer opnieuw.');
  }

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new ApiError(response.status, data?.message || 'De server kon je aanvraag niet verwerken.');
  }
  if (response.status === 204) {
    return undefined as T;
  }
  try {
    return await response.json();
  } catch {
    throw new Error('De FarmMatch-server stuurde een onverwacht antwoord.');
  }
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Er ging iets mis. Probeer opnieuw.';
}
