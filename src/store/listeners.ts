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
import { storageKeys, writeJson } from '../lib/storage';
import { signOut } from './session';

interface PersistedSlices {
  auth: AuthState;
  favourites: FavouritesState;
  notes: NotesState;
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

/** Any 401 from the auth API means the token is no longer trusted — sign out everywhere. */
listenerMiddleware.startListening({
  predicate: (action) => action.type === SESSION_REJECTED,
  effect: async (_action, api) => {
    const state = api.getState() as PersistedSlices;
    if (state.auth.status !== 'signedIn') return;
    await api.dispatch(signOut('Your session has expired. Please sign in again.'));
  },
});
