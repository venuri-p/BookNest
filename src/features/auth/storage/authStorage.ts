import * as SecureStore from 'expo-secure-store';
import type { StoredSession } from '../types';

const SESSION_KEY = 'booknest_auth_session';

export async function saveSession(session: StoredSession) {
  await SecureStore.setItemAsync(
    SESSION_KEY,
    JSON.stringify(session),
  );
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
