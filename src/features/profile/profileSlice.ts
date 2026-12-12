import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { z } from 'zod';

import { DEFAULT_LEAGUE, LEAGUES } from '../teams/leagues';

export const BIO_MAX_LENGTH = 160;

/**
 * Per-user, on-device profile customisation and preferences.
 * DummyJSON simulates profile updates (nothing is stored server-side), so the
 * device keeps the edited values; they never contain secrets.
 */
export const profileSchema = z.object({
  firstName: z.string().max(40).optional().catch(undefined),
  lastName: z.string().max(40).optional().catch(undefined),
  bio: z.string().max(BIO_MAX_LENGTH).optional().catch(undefined),
  avatarUri: z
    .string()
    .startsWith('file://')
    .refine((u) => !u.includes('..'))
    .optional()
    .catch(undefined),
  defaultLeague: z
    .string()
    .refine((l) => LEAGUES.some((x) => x.name === l))
    .catch(DEFAULT_LEAGUE),
  hapticsEnabled: z.boolean().catch(true),
  favouriteSort: z.enum(['recent', 'name', 'league']).catch('recent'),
});

export type ProfileState = z.infer<typeof profileSchema>;
export type FavouriteSort = ProfileState['favouriteSort'];

export const initialProfileState: ProfileState = {
  defaultLeague: DEFAULT_LEAGUE,
  hapticsEnabled: true,
  favouriteSort: 'recent',
};

export interface ProfileEdits {
  firstName: string;
  lastName: string;
  bio?: string;
  avatarUri?: string;
}

const profileSlice = createSlice({
  name: 'profile',
  initialState: initialProfileState,
  reducers: {
    profileEdited(state, action: PayloadAction<ProfileEdits>) {
      return { ...state, ...action.payload };
    },
    defaultLeagueChanged(state, action: PayloadAction<string>) {
      if (LEAGUES.some((l) => l.name === action.payload)) state.defaultLeague = action.payload;
    },
    hapticsToggled(state, action: PayloadAction<boolean>) {
      state.hapticsEnabled = action.payload;
    },
    favouriteSortChanged(state, action: PayloadAction<FavouriteSort>) {
      state.favouriteSort = action.payload;
    },
    profileHydrated(_state, action: PayloadAction<ProfileState>) {
      return action.payload;
    },
    profileReset() {
      return initialProfileState;
    },
  },
});

export const {
  profileEdited,
  defaultLeagueChanged,
  hapticsToggled,
  favouriteSortChanged,
  profileHydrated,
  profileReset,
} = profileSlice.actions;
export const profileReducer = profileSlice.reducer;

interface WithProfileAndAuth {
  profile: ProfileState;
  auth: { user: { firstName: string; lastName: string; image?: string } | null };
}

/** Name shown in the UI: the user's local edit wins over the server profile. */
export const selectDisplayName = (s: WithProfileAndAuth) => ({
  firstName: s.profile.firstName || s.auth.user?.firstName || '',
  lastName: s.profile.lastName ?? s.auth.user?.lastName ?? '',
});
