import { compareTeams, countEdges } from '../features/compare/compareTeams';
import type { Match } from '../features/teams/mapExtras';
import type { Team } from '../features/teams/types';

const team = (id: string, formedYear?: number): Team => ({ id, name: `T${id}`, sport: 'Soccer', league: 'EPL', formedYear });
const match = (homeId: string, hs: number, awayId: string, as: number): Match => ({
  id: `${homeId}-${awayId}`,
  home: { id: homeId, name: `T${homeId}`, score: hs },
  away: { id: awayId, name: `T${awayId}`, score: as },
});

describe('compareTeams', () => {
  test('gives the older club the edge on Founded', () => {
    const rows = compareTeams({ team: team('1', 1886) }, { team: team('2', 1905) });
    expect(rows.find((r) => r.label === 'Founded')?.edge).toBe('a');
  });

  test('gives the side that won its last match the edge', () => {
    const rows = compareTeams(
      { team: team('1'), last: match('1', 0, '9', 2) },
      { team: team('2'), last: match('8', 1, '2', 3) },
    );
    const last = rows.find((r) => r.label === 'Last result');
    expect(last?.edge).toBe('b');
    expect(last?.b).toBe('Won 1–3 vs T8');
  });

  test('has no edge when data is missing, and counts edges per side', () => {
    const rows = compareTeams({ team: team('1', 1900) }, { team: team('2') });
    expect(rows.every((r) => r.edge === undefined)).toBe(true);
    expect(countEdges(rows)).toEqual({ a: 0, b: 0 });
  });
});
