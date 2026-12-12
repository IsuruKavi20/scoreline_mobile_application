import type { FavouriteSort } from '../profile/profileSlice';
import type { Favourite } from './favouritesSlice';

/** Pure, non-mutating sort + filter used by the Favourites tab. */
export function sortFavourites(
  items: readonly Favourite[],
  sort: FavouriteSort,
  options: { onlyWithNotes?: boolean; notedIds?: ReadonlySet<string> } = {},
): Favourite[] {
  const filtered = options.onlyWithNotes
    ? items.filter((f) => options.notedIds?.has(f.id))
    : [...items];
  switch (sort) {
    case 'name':
      return filtered.sort((a, b) => a.name.localeCompare(b.name));
    case 'league':
      return filtered.sort((a, b) => a.league.localeCompare(b.league) || a.name.localeCompare(b.name));
    default:
      return filtered.sort((a, b) => b.addedAt - a.addedAt);
  }
}
