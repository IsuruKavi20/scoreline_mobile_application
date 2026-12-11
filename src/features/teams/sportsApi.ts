import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { SPORTS_BASE_URL } from '../../config/env';
import { isValidTeamId, mapTeams } from './mapTeam';
import type { Team, TeamsResponse } from './types';

const CACHE_SECONDS = 300;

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
    teamById: build.query<Team | null, string>({
      queryFn: async (id, _api, _extra, baseQuery) => {
        if (!isValidTeamId(id)) {
          return { error: { status: 'CUSTOM_ERROR', error: 'Invalid team id' } };
        }
        const result = await baseQuery(`lookupteam.php?id=${id}`);
        if (result.error) return { error: result.error };
        const [team] = mapTeams((result.data as TeamsResponse).teams);
        return { data: team ?? null };
      },
      providesTags: (_r, _e, id) => [{ type: 'Team', id }],
    }),
  }),
});

export const { useTeamsByLeagueQuery, useTeamByIdQuery } = sportsApi;
