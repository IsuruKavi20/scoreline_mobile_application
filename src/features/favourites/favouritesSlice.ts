import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { z } from 'zod';

import type { Team } from '../teams/types';

/** Minimal snapshot so the Favourites tab renders instantly and offline. */
export const favouriteSchema = z.object({
  id: z.string().regex(/^\d+$/),
  name: z.string().min(1).max(120),
  league: z.string().max(120),
  badge: z.string().startsWith('https://').optional(),
  addedAt: z.number(),
});
export const favouritesFileSchema = z.array(favouriteSchema);

export type Favourite = z.infer<typeof favouriteSchema>;

export interface FavouritesState {
  /** Ordered newest first. */
  items: Favourite[];
}

export const initialFavouritesState: FavouritesState = { items: [] };

export function toFavourite(team: Pick<Team, 'id' | 'name' | 'league' | 'badge'>, now = Date.now()): Favourite {
  return { id: team.id, name: team.name, league: team.league, badge: team.badge, addedAt: now };
}

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState: initialFavouritesState,
  reducers: {
    favouriteToggled(state, action: PayloadAction<Favourite>) {
      const exists = state.items.some((f) => f.id === action.payload.id);
      state.items = exists
        ? state.items.filter((f) => f.id !== action.payload.id)
        : [action.payload, ...state.items];
    },
    favouriteRemoved(state, action: PayloadAction<string>) {
      state.items = state.items.filter((f) => f.id !== action.payload);
    },
    favouritesHydrated(_state, action: PayloadAction<Favourite[]>) {
      return { items: action.payload };
    },
    favouritesReset() {
      return initialFavouritesState;
    },
  },
});

export const { favouriteToggled, favouriteRemoved, favouritesHydrated, favouritesReset } =
  favouritesSlice.actions;
export const favouritesReducer = favouritesSlice.reducer;

interface WithFavourites {
  favourites: FavouritesState;
}
export const selectFavourites = (s: WithFavourites) => s.favourites.items;
export const selectIsFavourite = (id: string) => (s: WithFavourites) =>
  s.favourites.items.some((f) => f.id === id);
