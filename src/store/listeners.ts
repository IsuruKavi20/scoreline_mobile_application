import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';

import { PERSIST_DEBOUNCE_MS } from '../config/env';
import { SESSION_REJECTED } from '../features/auth/authApi';
import type { AuthState } from '../features/auth/authSlice';
import {
  favouriteRemoved,
  favouriteToggled,
  type FavouritesState,
} from '../features/favourites/favouritesSlice';
import { noteDeleted, noteSaved, type NotesState } from '../features/notes/notesSlice';
import {
  defaultLeagueChanged,
  favouriteSortChanged,
  hapticsToggled,
  profileEdited,
  profileHydrated,
  profileReset,
  type ProfileState,
} from '../features/profile/profileSlice';
import {
  onboardingCompleted,
  themeModeChanged,
  toPersistedSettings,
  type SettingsState,
} from '../features/settings/settingsSlice';
import { setHapticsEnabled } from '../lib/haptics';
import { storageKeys, writeJson } from '../lib/storage';
import { signOut } from './session';

interface PersistedSlices {
  auth: AuthState;
  favourites: FavouritesState;
  notes: NotesState;
  profile: ProfileState;
  settings: SettingsState;
}

export const listenerMiddleware = createListenerMiddleware();

/** Persist favourites (debounced) whenever they change, scoped to the signed-in user. */
listenerMiddleware.startListening({
  matcher: isAnyOf(favouriteToggled, favouriteRemoved),
  effect: async (_action, api) => {
    api.cancelActiveListeners();
    await api.delay(PERSIST_DEBOUNCE_MS);
    const state = api.getState() as PersistedSlices;
    if (!state.auth.user) return;
    await writeJson(storageKeys.favourites(state.auth.user.id), state.favourites.items);
  },
});

listenerMiddleware.startListening({
  matcher: isAnyOf(noteSaved, noteDeleted),
  effect: async (_action, api) => {
    const state = api.getState() as PersistedSlices;
    if (!state.auth.user) return;
    await writeJson(storageKeys.notes(state.auth.user.id), state.notes.byTeamId);
  },
});

listenerMiddleware.startListening({
  matcher: isAnyOf(profileEdited, defaultLeagueChanged, hapticsToggled, favouriteSortChanged),
  effect: async (_action, api) => {
    const state = api.getState() as PersistedSlices;
    if (!state.auth.user) return;
    await writeJson(storageKeys.profile(state.auth.user.id), state.profile);
  },
});

/** Device settings are not user-scoped: persist them even while signed out. */
listenerMiddleware.startListening({
  matcher: isAnyOf(themeModeChanged, onboardingCompleted),
  effect: async (_action, api) => {
    const state = api.getState() as PersistedSlices;
    await writeJson(storageKeys.device, toPersistedSettings(state.settings));
  },
});

/** Keep the haptics module in sync with the user's preference. */
listenerMiddleware.startListening({
  matcher: isAnyOf(hapticsToggled, profileHydrated, profileReset),
  effect: (_action, api) => {
    setHapticsEnabled((api.getState() as PersistedSlices).profile.hapticsEnabled);
  },
});

/** Any 401 from the auth API means the token is no longer trusted — sign out everywhere. */
listenerMiddleware.startListening({
  predicate: (action) => action.type === SESSION_REJECTED,
  effect: async (_action, api) => {
    const state = api.getState() as PersistedSlices;
    if (state.auth.status !== 'signedIn') return;
    await api.dispatch(signOut('Your session has expired. Please sign in again.'));
  },
});
