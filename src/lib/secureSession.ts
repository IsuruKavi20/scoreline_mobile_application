import * as SecureStore from 'expo-secure-store';
import { z } from 'zod';

import { logger } from './logger';

/**
 * The auth session lives ONLY in the platform keystore (iOS Keychain /
 * Android Keystore-backed encrypted storage) — encryption at rest.
 * AsyncStorage/MMKV are never used for tokens.
 */
const SESSION_KEY = 'scoreline.session.v1';

const sessionSchema = z.object({
  accessToken: z.string().min(1),
  expiresAt: z.number().int().positive(),
});

export type StoredSession = z.infer<typeof sessionSchema>;

const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

export async function saveSession(session: StoredSession): Promise<void> {
  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session), OPTIONS);
}

export async function loadSession(): Promise<StoredSession | null> {
  try {
    const raw = await SecureStore.getItemAsync(SESSION_KEY, OPTIONS);
    if (!raw) return null;
    const parsed = sessionSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch (error) {
    logger.warn('Unable to read secure session', { error });
    return null;
  }
}

/** Deletes the stored session, retrying once. Returns false if the keystore refused. */
export async function clearSession(): Promise<boolean> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      await SecureStore.deleteItemAsync(SESSION_KEY, OPTIONS);
      return true;
    } catch (error) {
      logger.warn('Unable to clear secure session', { attempt, error });
    }
  }
  return false;
}

export function isExpired(session: StoredSession, now: number = Date.now()): boolean {
  return session.expiresAt <= now;
}
