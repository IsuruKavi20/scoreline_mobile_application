import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { AuthUser } from './types';

export type AuthStatus = 'restoring' | 'signedOut' | 'signedIn';

export interface AuthState {
  status: AuthStatus;
  /** Held in memory only while signed in; the durable copy lives in SecureStore. */
  token: string | null;
  expiresAt: number | null;
  user: AuthUser | null;
  /** One-off message for the login screen (e.g. "session expired"). */
  notice: string | null;
}

export const initialAuthState: AuthState = {
  status: 'restoring',
  token: null,
  expiresAt: null,
  user: null,
  notice: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    signedIn(state, action: PayloadAction<{ token: string; expiresAt: number; user: AuthUser }>) {
      state.status = 'signedIn';
      state.token = action.payload.token;
      state.expiresAt = action.payload.expiresAt;
      state.user = action.payload.user;
      state.notice = null;
    },
    signedOut(_state, action: PayloadAction<{ notice?: string } | undefined>) {
      return { ...initialAuthState, status: 'signedOut', notice: action.payload?.notice ?? null };
    },
    noticeCleared(state) {
      state.notice = null;
    },
  },
});

export const { signedIn, signedOut, noticeCleared } = authSlice.actions;
export const authReducer = authSlice.reducer;
