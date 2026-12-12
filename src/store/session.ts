import { createAsyncThunk } from '@reduxjs/toolkit';

import { authApi, toAuthUser } from '../features/auth/authApi';
import { signedIn, signedOut } from '../features/auth/authSlice';
import type { AuthUser, LoginRequest } from '../features/auth/types';
import {
  favouritesFileSchema,
  favouritesHydrated,
  favouritesReset,
} from '../features/favourites/favouritesSlice';
import { notesFileSchema, notesHydrated, notesReset } from '../features/notes/notesSlice';
import {
  initialProfileState,
  profileHydrated,
  profileReset,
  profileSchema,
} from '../features/profile/profileSlice';
import { sportsApi } from '../features/teams/sportsApi';
import { AUTH_BASE_URL, SESSION_TTL_MINUTES } from '../config/env';
import { clearSession, isExpired, loadSession, saveSession } from '../lib/secureSession';
import { deleteAllPhotos } from '../features/notes/photoService';
import { readJson, removeKeys, storageKeys } from '../lib/storage';

const MS_PER_MINUTE = 60_000;
const ME_TIMEOUT_MS = 15_000;

async function loadUserData(userId: number) {
  const [favourites, notes, profile] = await Promise.all([
    readJson(storageKeys.favourites(userId), favouritesFileSchema, []),
    readJson(storageKeys.notes(userId), notesFileSchema, {}),
    readJson(storageKeys.profile(userId), profileSchema, initialProfileState),
  ]);
  return [favouritesHydrated(favourites), notesHydrated(notes), profileHydrated(profile)] as const;
}

/** Clears every trace of the session: keystore, server caches and in-memory user data. */
export const signOut = createAsyncThunk('session/signOut', async (notice: string | undefined, { dispatch }) => {
  await clearSession();
  dispatch(authApi.util.resetApiState());
  dispatch(sportsApi.util.resetApiState());
  dispatch(favouritesReset());
  dispatch(notesReset());
  dispatch(profileReset());
  dispatch(signedOut(notice ? { notice } : undefined));
});

/** "Clear my data": wipes this user's favourites, notes, photos and preferences from the device. */
export const clearLocalData = createAsyncThunk('session/clearLocalData', async (userId: number, { dispatch }) => {
  deleteAllPhotos(userId);
  await removeKeys([storageKeys.favourites(userId), storageKeys.notes(userId), storageKeys.profile(userId)]);
  dispatch(favouritesReset());
  dispatch(notesReset());
  dispatch(profileReset());
});

export const signIn = createAsyncThunk<AuthUser, LoginRequest, { rejectValue: string }>(
  'session/signIn',
  async (credentials, { dispatch, rejectWithValue }) => {
    // track:false — RTK Query must not keep the password (args) or token (data) in the store.
    const result = await dispatch(authApi.endpoints.login.initiate(credentials, { track: false }));
    if ('error' in result) {
      const status = result.error && 'status' in result.error ? result.error.status : undefined;
      return rejectWithValue(
        status === 400 || status === 401
          ? 'Incorrect username or password.'
          : 'Could not reach the server. Check your connection and try again.',
      );
    }
    const { accessToken, ...profile } = result.data;
    const user = toAuthUser(profile);
    const expiresAt = Date.now() + SESSION_TTL_MINUTES * MS_PER_MINUTE;
    try {
      await saveSession({ accessToken, expiresAt });
      (await loadUserData(user.id)).forEach((a) => dispatch(a));
    } catch {
      await clearSession();
      return rejectWithValue('Could not store your session securely on this device.');
    }
    dispatch(signedIn({ token: accessToken, expiresAt, user }));
    return user;
  },
);

/**
 * On launch: never trust a cached profile. Re-validate the stored token with
 * the server (/auth/me); expired or rejected tokens are wiped.
 */
export const restoreSession = createAsyncThunk('session/restore', async (_: void, { dispatch }) => {
  const session = await loadSession();
  if (!session) {
    dispatch(signedOut());
    return;
  }
  if (isExpired(session)) {
    await dispatch(signOut('Your session has expired. Please sign in again.'));
    return;
  }
  const result = await fetchMe(session.accessToken);
  if (result.kind === 'ok') {
    (await loadUserData(result.user.id)).forEach((a) => dispatch(a));
    dispatch(signedIn({ token: session.accessToken, expiresAt: session.expiresAt, user: result.user }));
    return;
  }
  if (result.kind === 'rejected') {
    await dispatch(signOut('Your session has expired. Please sign in again.'));
    return;
  }
  // Network failure: keep the token (it is still valid) but ask the user to sign in when online.
  dispatch(signedOut({ notice: "We couldn't verify your session. Check your connection and sign in." }));
});

type MeResult = { kind: 'ok'; user: AuthUser } | { kind: 'rejected' } | { kind: 'offline' };

async function fetchMe(token: string): Promise<MeResult> {
  try {
    const response = await fetch(`${AUTH_BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(ME_TIMEOUT_MS),
    });
    if (response.status === 401 || response.status === 403) return { kind: 'rejected' };
    if (!response.ok) return { kind: 'offline' };
    return { kind: 'ok', user: toAuthUser((await response.json()) as AuthUser) };
  } catch {
    return { kind: 'offline' };
  }
}
