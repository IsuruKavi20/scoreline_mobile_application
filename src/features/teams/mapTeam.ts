import { cleanString, normaliseWebsite, safeHex, safeHttpsUrl } from '../../lib/sanitize';
import type { Team, TeamDto } from './types';

const CURRENT_YEAR = new Date().getFullYear();
const TEAM_ID = /^\d{1,10}$/;

export function isValidTeamId(id: string): boolean {
  return TEAM_ID.test(id);
}

function parseYear(input: string | null | undefined): number | undefined {
  if (!input) return undefined;
  const year = Number.parseInt(input, 10);
  return Number.isInteger(year) && year > 1800 && year <= CURRENT_YEAR ? year : undefined;
}

/** Converts an untrusted API row into a safe Team, or null if the row is unusable. */
export function mapTeam(dto: TeamDto): Team | null {
  const name = cleanString(dto.strTeam);
  if (!name || !isValidTeamId(String(dto.idTeam))) return null;
  return {
    id: String(dto.idTeam),
    name,
    shortName: cleanString(dto.strTeamShort),
    formedYear: parseYear(dto.intFormedYear),
    sport: cleanString(dto.strSport) ?? 'Sport',
    league: cleanString(dto.strLeague) ?? 'Unknown league',
    stadium: cleanString(dto.strStadium),
    location: cleanString(dto.strLocation),
    country: cleanString(dto.strCountry),
    description: cleanString(dto.strDescriptionEN),
    badge: safeHttpsUrl(dto.strBadge),
    banner: safeHttpsUrl(dto.strBanner),
    fanart: safeHttpsUrl(dto.strFanart1),
    colour: safeHex(dto.strColour1),
    website: normaliseWebsite(dto.strWebsite),
  };
}

export function mapTeams(dtos: TeamDto[] | null | undefined): Team[] {
  if (!dtos) return [];
  const seen = new Set<string>();
  return dtos
    .map(mapTeam)
    .filter((t): t is Team => t !== null && !seen.has(t.id) && Boolean(seen.add(t.id)));
}
