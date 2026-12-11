import {
  favouriteRemoved,
  favouritesHydrated,
  favouritesReducer,
  favouritesReset,
  favouriteToggled,
  initialFavouritesState,
  toFavourite,
} from '../features/favourites/favouritesSlice';

const arsenal = toFavourite({ id: '133604', name: 'Arsenal', league: 'English Premier League' }, 1);
const chelsea = toFavourite({ id: '133610', name: 'Chelsea', league: 'English Premier League' }, 2);

describe('favouritesSlice', () => {
  it('adds a team on first toggle and removes it on the second', () => {
    const added = favouritesReducer(initialFavouritesState, favouriteToggled(arsenal));
    expect(added.items).toEqual([arsenal]);
    const removed = favouritesReducer(added, favouriteToggled(arsenal));
    expect(removed.items).toEqual([]);
  });

  it('keeps newest favourites first and never duplicates', () => {
    let state = favouritesReducer(initialFavouritesState, favouriteToggled(arsenal));
    state = favouritesReducer(state, favouriteToggled(chelsea));
    expect(state.items.map((f) => f.id)).toEqual(['133610', '133604']);
  });

  it('does not mutate the previous state', () => {
    const before = favouritesReducer(initialFavouritesState, favouriteToggled(arsenal));
    const snapshot = JSON.stringify(before);
    favouritesReducer(before, favouriteToggled(chelsea));
    expect(JSON.stringify(before)).toBe(snapshot);
  });

  it('hydrates, removes by id and resets', () => {
    const hydrated = favouritesReducer(initialFavouritesState, favouritesHydrated([arsenal, chelsea]));
    expect(hydrated.items).toHaveLength(2);
    expect(favouritesReducer(hydrated, favouriteRemoved('133604')).items).toEqual([chelsea]);
    expect(favouritesReducer(hydrated, favouritesReset())).toEqual(initialFavouritesState);
  });

  it('stores only a minimal snapshot of the team', () => {
    expect(Object.keys(arsenal).sort()).toEqual(['addedAt', 'badge', 'id', 'league', 'name']);
  });
});
