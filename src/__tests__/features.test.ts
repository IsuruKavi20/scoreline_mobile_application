import { sortFavourites } from '../features/favourites/sortFavourites';
import { toFavourite } from '../features/favourites/favouritesSlice';
import {
  defaultLeagueChanged,
  initialProfileState,
  profileEdited,
  profileReducer,
  profileSchema,
} from '../features/profile/profileSlice';
import { editProfileSchema } from '../features/profile/schemas';
import { mapMatch, mapPlayer, matchOutcome, sortSquad, type EventDto } from '../features/teams/mapExtras';

const event: EventDto = {
  idEvent: '2594545',
  strHomeTeam: 'Arsenal',
  strAwayTeam: 'Real Madrid',
  idHomeTeam: '133604',
  idAwayTeam: '133738',
  intHomeScore: '2',
  intAwayScore: '4',
  strTimestamp: '2026-12-09T20:00:00',
  strHomeTeamBadge: 'https://r2.thesportsdb.com/a.png',
  strAwayTeamBadge: 'http://insecure/b.png',
};

describe('match mapping', () => {
  it('maps scores, badges and a UTC kickoff', () => {
    const match = mapMatch(event);
    expect(match?.home.score).toBe(2);
    expect(match?.away.badge).toBeUndefined();
    expect(match?.kickoff).toBe(Date.UTC(2026, 11, 9, 20, 0, 0));
  });

  it('computes the result from either team’s point of view', () => {
    const match = mapMatch(event)!;
    expect(matchOutcome(match, '133604')).toBe('loss');
    expect(matchOutcome(match, '133738')).toBe('win');
    expect(matchOutcome(mapMatch({ ...event, intHomeScore: null, intAwayScore: null })!, '133604')).toBe('upcoming');
    expect(matchOutcome(mapMatch({ ...event, intHomeScore: '1', intAwayScore: '1' })!, '133604')).toBe('draw');
  });
});

describe('squad mapping', () => {
  it('computes age and lists players before staff', () => {
    const now = new Date('2026-12-12');
    const coach = mapPlayer({ idPlayer: '1', strPlayer: 'Coach', strPosition: 'Assistant Coach' }, now)!;
    const player = mapPlayer({ idPlayer: '2', strPlayer: 'Bukayo Saka', strPosition: 'Winger', dateBorn: '2001-09-05' }, now)!;
    expect(player.age).toBe(25);
    expect(sortSquad([coach, player]).map((p) => p.name)).toEqual(['Bukayo Saka', 'Coach']);
    expect(mapPlayer({ idPlayer: 'x', strPlayer: 'Bad' })).toBeNull();
  });
});

describe('sortFavourites', () => {
  const a = toFavourite({ id: '1', name: 'Chelsea', league: 'English Premier League' }, 1);
  const b = toFavourite({ id: '2', name: 'Arsenal', league: 'English Premier League' }, 3);
  const c = toFavourite({ id: '3', name: 'Lakers', league: 'NBA' }, 2);

  it('sorts by recency, name or league without mutating the input', () => {
    const input = [a, b, c];
    expect(sortFavourites(input, 'recent').map((f) => f.id)).toEqual(['2', '3', '1']);
    expect(sortFavourites(input, 'name').map((f) => f.name)).toEqual(['Arsenal', 'Chelsea', 'Lakers']);
    expect(sortFavourites(input, 'league').map((f) => f.id)).toEqual(['2', '1', '3']);
    expect(input.map((f) => f.id)).toEqual(['1', '2', '3']);
  });

  it('can filter to teams that have notes', () => {
    expect(sortFavourites([a, b, c], 'recent', { onlyWithNotes: true, notedIds: new Set(['3']) })).toEqual([c]);
  });
});

describe('profile', () => {
  it('stores edits and only accepts known leagues', () => {
    let state = profileReducer(initialProfileState, profileEdited({ firstName: 'Isuru', lastName: 'P', bio: 'Hi' }));
    expect(state.firstName).toBe('Isuru');
    state = profileReducer(state, defaultLeagueChanged('Made Up League'));
    expect(state.defaultLeague).toBe(initialProfileState.defaultLeague);
    state = profileReducer(state, defaultLeagueChanged('NBA'));
    expect(state.defaultLeague).toBe('NBA');
  });

  it('repairs tampered persisted preferences instead of crashing', () => {
    const parsed = profileSchema.parse({ defaultLeague: 'Hacked', hapticsEnabled: 'yes', avatarUri: 'file:///../../etc', favouriteSort: 'x' });
    expect(parsed).toEqual(expect.objectContaining({ defaultLeague: 'English Premier League', hapticsEnabled: true, avatarUri: undefined, favouriteSort: 'recent' }));
  });

  it('validates profile edits', () => {
    expect(editProfileSchema.safeParse({ firstName: '', lastName: 'P', bio: '' }).success).toBe(false);
    expect(editProfileSchema.safeParse({ firstName: 'Isuru', lastName: 'Perera', bio: 'a'.repeat(161) }).success).toBe(false);
    expect(editProfileSchema.safeParse({ firstName: 'Isuru', lastName: 'Perera', bio: 'Gunner' }).success).toBe(true);
  });
});
