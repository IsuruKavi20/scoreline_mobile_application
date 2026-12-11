import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

import { favouriteToggled, toFavourite } from '../features/favourites/favouritesSlice';
import { noteSaved } from '../features/notes/notesSlice';
import { isExpired, loadSession, saveSession } from '../lib/secureSession';
import { makeStore } from '../store';
import { restoreSession, signOut } from '../store/session';

const user = { id: 1, username: 'emilys', firstName: 'Emily', lastName: 'Johnson', email: 'e@x.com' };

describe('secure session storage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('stores the token in SecureStore and never in AsyncStorage', async () => {
    await saveSession({ accessToken: 'abc.def.ghi', expiresAt: Date.now() + 60_000 });
    expect(SecureStore.setItemAsync).toHaveBeenCalledTimes(1);
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    expect((await loadSession())?.accessToken).toBe('abc.def.ghi');
  });

  it('detects expired sessions', () => {
    expect(isExpired({ accessToken: 't', expiresAt: 1000 }, 2000)).toBe(true);
    expect(isExpired({ accessToken: 't', expiresAt: 3000 }, 2000)).toBe(false);
  });
});

describe('session thunks', () => {
  it('signOut wipes the keystore entry, user data and auth state', async () => {
    const store = makeStore({
      auth: { status: 'signedIn', token: 'abc', expiresAt: Date.now() + 1000, user, notice: null },
    });
    await saveSession({ accessToken: 'abc', expiresAt: Date.now() + 60_000 });
    store.dispatch(favouriteToggled(toFavourite({ id: '1', name: 'A', league: 'L' })));
    store.dispatch(noteSaved({ teamId: '1', note: { text: 'hi', updatedAt: 1 } }));

    await store.dispatch(signOut(undefined));

    const state = store.getState();
    expect(state.auth.status).toBe('signedOut');
    expect(state.auth.token).toBeNull();
    expect(state.favourites.items).toEqual([]);
    expect(state.notes.byTeamId).toEqual({});
    expect(SecureStore.deleteItemAsync).toHaveBeenCalled();
    expect(await loadSession()).toBeNull();
  });

  it('restoreSession signs out and shows a notice when the stored token has expired', async () => {
    await saveSession({ accessToken: 'old', expiresAt: Date.now() - 1 });
    const store = makeStore();
    await store.dispatch(restoreSession());
    expect(store.getState().auth.status).toBe('signedOut');
    expect(store.getState().auth.notice).toMatch(/expired/i);
  });

  it('restoreSession validates the token with the server before signing in', async () => {
    await saveSession({ accessToken: 'good', expiresAt: Date.now() + 60_000 });
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify(user), { status: 200 }));
    const store = makeStore();
    await store.dispatch(restoreSession());
    expect(fetchMock).toHaveBeenCalledWith(
      'https://dummyjson.com/auth/me',
      expect.objectContaining({ headers: { Authorization: 'Bearer good' } }),
    );
    expect(store.getState().auth.status).toBe('signedIn');
    expect(store.getState().auth.user?.firstName).toBe('Emily');
    fetchMock.mockRestore();
  });
});
