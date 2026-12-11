/** Raw shape returned by TheSportsDB (only the fields we read). Everything is nullable. */
export interface TeamDto {
  idTeam: string;
  strTeam: string | null;
  strTeamShort?: string | null;
  intFormedYear?: string | null;
  strSport?: string | null;
  strLeague?: string | null;
  strStadium?: string | null;
  strLocation?: string | null;
  strCountry?: string | null;
  strDescriptionEN?: string | null;
  strBadge?: string | null;
  strBanner?: string | null;
  strFanart1?: string | null;
  strColour1?: string | null;
  strWebsite?: string | null;
}

export interface TeamsResponse {
  teams: TeamDto[] | null;
}

/** Normalised, sanitised team used everywhere in the UI. */
export interface Team {
  id: string;
  name: string;
  shortName?: string;
  formedYear?: number;
  sport: string;
  league: string;
  stadium?: string;
  location?: string;
  country?: string;
  description?: string;
  badge?: string;
  banner?: string;
  fanart?: string;
  colour?: string;
  website?: string;
}
