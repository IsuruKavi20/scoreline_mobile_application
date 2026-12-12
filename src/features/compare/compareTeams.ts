import { matchOutcome, type Match, type MatchOutcome } from '../teams/mapExtras';
import type { Team } from '../teams/types';

export type Side = 'a' | 'b';

export interface CompareRow {
  label: string;
  a?: string;
  b?: string;
  /** Which side "wins" this row, if the row is comparable. */
  edge?: Side;
}

export interface CompareInput {
  team: Team;
  last?: Match | null;
}

const OUTCOME_LABEL: Record<MatchOutcome, string> = { win: 'Won', loss: 'Lost', draw: 'Drew', upcoming: '—' };
const OUTCOME_POINTS: Record<MatchOutcome, number> = { win: 3, draw: 1, loss: 0, upcoming: -1 };

function lastResult(input: CompareInput): { label?: string; points: number } {
  const m = input.last;
  if (!m) return { points: -1 };
  const outcome = matchOutcome(m, input.team.id);
  if (outcome === 'upcoming') return { points: -1 };
  const isHome = m.home.id === input.team.id;
  const opponent = isHome ? m.away.name : m.home.name;
  return { label: `${OUTCOME_LABEL[outcome]} ${m.home.score}–${m.away.score} vs ${opponent}`, points: OUTCOME_POINTS[outcome] };
}

function edgeBy(a: number | undefined, b: number | undefined, higherWins: boolean): Side | undefined {
  if (a === undefined || b === undefined || a === b) return undefined;
  return (a > b) === higherWins ? 'a' : 'b';
}

/** Pure side-by-side comparison so the screen stays presentational (and testable). */
export function compareTeams(a: CompareInput, b: CompareInput): CompareRow[] {
  const ra = lastResult(a);
  const rb = lastResult(b);
  const pts = (n: number) => (n < 0 ? undefined : n);
  return [
    { label: 'League', a: a.team.league, b: b.team.league },
    { label: 'Country', a: a.team.country, b: b.team.country },
    {
      label: 'Founded',
      a: a.team.formedYear?.toString(),
      b: b.team.formedYear?.toString(),
      // Older club = more history.
      edge: edgeBy(a.team.formedYear, b.team.formedYear, false),
    },
    { label: 'Stadium', a: a.team.stadium, b: b.team.stadium },
    { label: 'Last result', a: ra.label, b: rb.label, edge: edgeBy(pts(ra.points), pts(rb.points), true) },
  ];
}

export function countEdges(rows: CompareRow[]): Record<Side, number> {
  return rows.reduce(
    (acc, r) => (r.edge ? { ...acc, [r.edge]: acc[r.edge] + 1 } : acc),
    { a: 0, b: 0 } as Record<Side, number>,
  );
}
