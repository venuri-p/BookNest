import * as SecureStore from 'expo-secure-store';
import type { AuthUser, RegisterResponse, StoredSession } from '../types';

const SESSION_KEY = 'booknest_auth_session';
const LOCAL_USERS_KEY = 'booknest_local_users';
const LOCAL_TOKEN_PREFIX = 'local-user:';

export async function saveSession(session: StoredSession) {
  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
}

export async function getSession(): Promise<StoredSession | null> {
  const value = await SecureStore.getItemAsync(SESSION_KEY);

  if (!value) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(value);

    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !('accessToken' in parsed) ||
      !('refreshToken' in parsed) ||
      typeof parsed.accessToken !== 'string' ||
      typeof parsed.refreshToken !== 'string'
    ) {
      return null;
    }

    return {
      accessToken: parsed.accessToken,
      refreshToken: parsed.refreshToken,
    };
  } catch {
    return null;
  }
}

export async function clearSession() {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}

async function getLocalUsers(): Promise<RegisterResponse[]> {
  const raw = await SecureStore.getItemAsync(LOCAL_USERS_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RegisterResponse[]) : [];
  } catch {
    return [];
  }
}

export async function saveRegisteredUser(user: RegisterResponse): Promise<void> {
  const existing = await getLocalUsers();
  const normalized = user.username.trim().toLowerCase();
  const filtered = existing.filter((u) => u.username.trim().toLowerCase() !== normalized);
  filtered.push(user);
  await SecureStore.setItemAsync(LOCAL_USERS_KEY, JSON.stringify(filtered));
}

export async function isLocalUsernameTaken(username: string): Promise<boolean> {
  const existing = await getLocalUsers();
  const normalized = username.trim().toLowerCase();
  return existing.some((u) => u.username.trim().toLowerCase() === normalized);
}

export async function findRegisteredUser(
  username: string,
  password: string,
): Promise<AuthUser | null> {
  const existing = await getLocalUsers();
  const normalized = username.trim().toLowerCase();
  const match = existing.find(
    (u) => u.username.trim().toLowerCase() === normalized && u.password === password,
  );
  if (!match) return null;
  return {
    id: match.id,
    username: match.username,
    email: match.email,
    firstName: match.firstName,
    lastName: match.lastName,
  };
}

export function createLocalSession(userId: number): StoredSession {
  return {
    accessToken: `${LOCAL_TOKEN_PREFIX}${userId}`,
    refreshToken: `local-refresh:${userId}`,
  };
}

export function isLocalAccessToken(accessToken: string): boolean {
  return accessToken.startsWith(LOCAL_TOKEN_PREFIX);
}

export async function getLocalUserByToken(accessToken: string): Promise<AuthUser | null> {
  if (!isLocalAccessToken(accessToken)) return null;
  const id = Number(accessToken.slice(LOCAL_TOKEN_PREFIX.length));
  if (Number.isNaN(id)) return null;

  const existing = await getLocalUsers();
  const match = existing.find((u) => u.id === id);
  if (!match) return null;

  return {
    id: match.id,
    username: match.username,
    email: match.email,
    firstName: match.firstName,
    lastName: match.lastName,
  };
}
