import { cleanString, safeHttpsUrl } from '../../lib/sanitize';

/** Raw TheSportsDB event row (fields we read). */
export interface EventDto {
  idEvent: string;
  strEvent?: string | null;
  strLeague?: string | null;
  strHomeTeam?: string | null;
  strAwayTeam?: string | null;
  idHomeTeam?: string | null;
  idAwayTeam?: string | null;
  intHomeScore?: string | null;
  intAwayScore?: string | null;
  strHomeTeamBadge?: string | null;
  strAwayTeamBadge?: string | null;
  strTimestamp?: string | null;
  dateEvent?: string | null;
  strVenue?: string | null;
  strStatus?: string | null;
}

export interface PlayerDto {
  idPlayer: string;
  strPlayer?: string | null;
  strPosition?: string | null;
  strNationality?: string | null;
  strNumber?: string | null;
  dateBorn?: string | null;
  strCutout?: string | null;
  strThumb?: string | null;
  strTeam?: string | null;
  strHeight?: string | null;
  strWeight?: string | null;
  strBirthLocation?: string | null;
  strDescriptionEN?: string | null;
  strFanart1?: string | null;
  strSide?: string | null;
  strStatus?: string | null;
}

export interface PlayerDetail extends Player {
  team?: string;
  height?: string;
  weight?: string;
  birthPlace?: string;
  bornOn?: string;
  description?: string;
  fanart?: string;
  foot?: string;
}

export interface MatchSide {
  id?: string;
  name: string;
  badge?: string;
  score?: number;
}

export interface Match {
  id: string;
  league?: string;
  home: MatchSide;
  away: MatchSide;
  /** Epoch ms, if the API gave a parseable date. */
  kickoff?: number;
  venue?: string;
  status?: string;
}

export type MatchOutcome = 'win' | 'loss' | 'draw' | 'upcoming';

export interface Player {
  id: string;
  name: string;
  position: string;
  nationality?: string;
  number?: string;
  age?: number;
  photo?: string;
}

const ID = /^\d{1,10}$/;

function parseScore(input: string | null | undefined): number | undefined {
  if (input == null || input === '') return undefined;
  const n = Number.parseInt(input, 10);
  return Number.isInteger(n) && n >= 0 && n < 1000 ? n : undefined;
}

function parseKickoff(dto: EventDto): number | undefined {
  const raw = dto.strTimestamp ?? dto.dateEvent;
  if (!raw) return undefined;
  // TheSportsDB timestamps are UTC without a zone suffix.
  const ms = Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(raw) || raw.length <= 10 ? raw : `${raw}Z`);
  return Number.isNaN(ms) ? undefined : ms;
}

export function mapMatch(dto: EventDto): Match | null {
  const home = cleanString(dto.strHomeTeam);
  const away = cleanString(dto.strAwayTeam);
  if (!ID.test(String(dto.idEvent)) || !home || !away) return null;
  return {
    id: String(dto.idEvent),
    league: cleanString(dto.strLeague),
    home: {
      id: dto.idHomeTeam && ID.test(dto.idHomeTeam) ? dto.idHomeTeam : undefined,
      name: home,
      badge: safeHttpsUrl(dto.strHomeTeamBadge),
      score: parseScore(dto.intHomeScore),
    },
    away: {
      id: dto.idAwayTeam && ID.test(dto.idAwayTeam) ? dto.idAwayTeam : undefined,
      name: away,
      badge: safeHttpsUrl(dto.strAwayTeamBadge),
      score: parseScore(dto.intAwayScore),
    },
    kickoff: parseKickoff(dto),
    venue: cleanString(dto.strVenue),
    status: cleanString(dto.strStatus),
  };
}

/** Result of a match from the point of view of `teamId`. */
export function matchOutcome(match: Match, teamId: string): MatchOutcome {
  const { home, away } = match;
  if (home.score === undefined || away.score === undefined) return 'upcoming';
  if (home.score === away.score) return 'draw';
  const homeWon = home.score > away.score;
  const isHome = home.id === teamId;
  return homeWon === isHome ? 'win' : 'loss';
}

function ageFrom(dateBorn: string | null | undefined, now = new Date()): number | undefined {
  if (!dateBorn) return undefined;
  const born = new Date(dateBorn);
  if (Number.isNaN(born.getTime())) return undefined;
  let age = now.getFullYear() - born.getFullYear();
  const beforeBirthday =
    now.getMonth() < born.getMonth() || (now.getMonth() === born.getMonth() && now.getDate() < born.getDate());
  if (beforeBirthday) age -= 1;
  return age > 0 && age < 100 ? age : undefined;
}

export function mapPlayer(dto: PlayerDto, now?: Date): Player | null {
  const name = cleanString(dto.strPlayer);
  if (!ID.test(String(dto.idPlayer)) || !name) return null;
  return {
    id: String(dto.idPlayer),
    name,
    position: cleanString(dto.strPosition) ?? 'Squad',
    nationality: cleanString(dto.strNationality),
    number: cleanString(dto.strNumber),
    age: ageFrom(dto.dateBorn, now),
    photo: safeHttpsUrl(dto.strCutout) ?? safeHttpsUrl(dto.strThumb),
  };
}

const STAFF = /coach|manager|director|physio|analyst|staff/i;

/** Players first, staff last, then by name. */
export function sortSquad(players: Player[]): Player[] {
  return [...players].sort((a, b) => {
    const staffDiff = Number(STAFF.test(a.position)) - Number(STAFF.test(b.position));
    return staffDiff !== 0 ? staffDiff : a.name.localeCompare(b.name);
  });
}

export function mapPlayerDetail(dto: PlayerDto, now?: Date): PlayerDetail | null {
  const base = mapPlayer(dto, now);
  if (!base) return null;
  return {
    ...base,
    photo: safeHttpsUrl(dto.strCutout) ?? safeHttpsUrl(dto.strThumb),
    team: cleanString(dto.strTeam),
    height: cleanString(dto.strHeight),
    weight: cleanString(dto.strWeight),
    birthPlace: cleanString(dto.strBirthLocation),
    bornOn: dto.dateBorn && /^\d{4}-\d{2}-\d{2}$/.test(dto.dateBorn) ? dto.dateBorn : undefined,
    description: cleanString(dto.strDescriptionEN),
    fanart: safeHttpsUrl(dto.strFanart1),
    foot: cleanString(dto.strSide),
  };
}
