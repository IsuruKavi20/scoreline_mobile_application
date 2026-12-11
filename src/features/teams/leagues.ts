export interface League {
  /** Exact league name TheSportsDB expects. */
  name: string;
  label: string;
}

export const LEAGUES: readonly League[] = [
  { name: 'English Premier League', label: 'Premier League' },
  { name: 'Spanish La Liga', label: 'La Liga' },
  { name: 'Italian Serie A', label: 'Serie A' },
  { name: 'German Bundesliga', label: 'Bundesliga' },
  { name: 'French Ligue 1', label: 'Ligue 1' },
  { name: 'NBA', label: 'NBA' },
  { name: 'NFL', label: 'NFL' },
];

export const DEFAULT_LEAGUE = LEAGUES[0].name;
