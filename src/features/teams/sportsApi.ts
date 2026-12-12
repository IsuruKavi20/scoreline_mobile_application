import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { SPORTS_BASE_URL } from '../../config/env';
import { mapMatch, mapPlayer, mapPlayerDetail, sortSquad, type PlayerDetail, type EventDto, type Match, type Player, type PlayerDto } from './mapExtras';
import { isValidTeamId, mapTeams } from './mapTeam';
import type { Team, TeamsResponse } from './types';

const CACHE_SECONDS = 300;
const SEARCH_MIN_LENGTH = 2;
const SEARCH_MAX_LENGTH = 40;

export interface TeamMatches {
  last: Match | null;
  next: Match | null;
}

const invalidId = { error: { status: 'CUSTOM_ERROR' as const, error: 'Invalid team id' } };

export const sportsApi = createApi({
  reducerPath: 'sportsApi',
  baseQuery: fetchBaseQuery({ baseUrl: SPORTS_BASE_URL, timeout: 15000 }),
  keepUnusedDataFor: CACHE_SECONDS,
  tagTypes: ['Team'],
  endpoints: (build) => ({
    teamsByLeague: build.query<Team[], string>({
      query: (league) => `search_all_teams.php?l=${encodeURIComponent(league)}`,
      transformResponse: (response: TeamsResponse) => mapTeams(response.teams),
    }),
    searchTeams: build.query<Team[], string>({
      query: (term) =>
        `searchteams.php?t=${encodeURIComponent(term.trim().slice(0, SEARCH_MAX_LENGTH))}`,
      transformResponse: (response: TeamsResponse) => mapTeams(response.teams),
    }),
    teamById: build.query<Team | null, string>({
      queryFn: async (id, _api, _extra, baseQuery) => {
        if (!isValidTeamId(id)) return invalidId;
        const result = await baseQuery(`lookupteam.php?id=${id}`);
        if (result.error) return { error: result.error };
        const [team] = mapTeams((result.data as TeamsResponse).teams);
        return { data: team ?? null };
      },
      providesTags: (_r, _e, id) => [{ type: 'Team', id }],
    }),
    teamMatches: build.query<TeamMatches, string>({
      queryFn: async (id, _api, _extra, baseQuery) => {
        if (!isValidTeamId(id)) return invalidId;
        const [last, next] = await Promise.all([
          baseQuery(`eventslast.php?id=${id}`),
          baseQuery(`eventsnext.php?id=${id}`),
        ]);
        if (last.error && next.error) return { error: last.error };
        const lastRows = (last.data as { results?: EventDto[] | null } | undefined)?.results ?? [];
        const nextRows = (next.data as { events?: EventDto[] | null } | undefined)?.events ?? [];
        return {
          data: {
            last: lastRows.map(mapMatch).find((m): m is Match => m !== null) ?? null,
            next: nextRows.map(mapMatch).find((m): m is Match => m !== null) ?? null,
          },
        };
      },
    }),
    teamPlayers: build.query<Player[], string>({
      queryFn: async (id, _api, _extra, baseQuery) => {
        if (!isValidTeamId(id)) return invalidId;
        const result = await baseQuery(`lookup_all_players.php?id=${id}`);
        if (result.error) return { error: result.error };
        const rows = (result.data as { player?: PlayerDto[] | null }).player ?? [];
        return { data: sortSquad(rows.map((r) => mapPlayer(r)).filter((p): p is Player => p !== null)) };
      },
    }),
    playerById: build.query<PlayerDetail | null, string>({
      queryFn: async (id, _api, _extra, baseQuery) => {
        if (!isValidTeamId(id)) return { error: { status: 'CUSTOM_ERROR', error: 'Invalid player id' } };
        const result = await baseQuery(`lookupplayer.php?id=${id}`);
        if (result.error) return { error: result.error };
        const row = (result.data as { players?: PlayerDto[] | null }).players?.[0];
        return { data: row ? mapPlayerDetail(row) : null };
      },
    }),
  }),
});

export const {
  useTeamsByLeagueQuery,
  useSearchTeamsQuery,
  useTeamByIdQuery,
  useTeamMatchesQuery,
  useTeamPlayersQuery,
  usePlayerByIdQuery,
} = sportsApi;

export { SEARCH_MIN_LENGTH };
