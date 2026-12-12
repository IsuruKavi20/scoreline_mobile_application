import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ZodType } from 'zod';

import { logger } from './logger';

/**
 * Non-secret, per-user JSON persistence. Keys are namespaced by user id so one
 * account never sees another account's favourites or notes on a shared device.
 * Tokens must NEVER go through this module — see lib/secureSession.ts.
 */
export const storageKeys = {
  favourites: (userId: number) => `@scoreline/favourites/v1/${userId}`,
  notes: (userId: number) => `@scoreline/notes/v1/${userId}`,
  profile: (userId: number) => `@scoreline/profile/v1/${userId}`,
  /** Device-wide, non-personal settings (theme, onboarding seen). */
  device: '@scoreline/device/v1',
};

export async function readJson<T>(key: string, schema: ZodType<T>, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = schema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      logger.warn('Discarding corrupt persisted data', { key });
      return fallback;
    }
    return parsed.data;
  } catch (error) {
    logger.warn('Failed to read persisted data', { key, error });
    return fallback;
  }
}

export async function removeKeys(keys: string[]): Promise<void> {
  try {
    await AsyncStorage.multiRemove(keys);
  } catch (error) {
    logger.error('Failed to remove persisted data', { error });
  }
}

export async function writeJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    logger.error('Failed to persist data', { key, error });
  }
}
