import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';

import { AUTH_BASE_URL, SESSION_TTL_MINUTES } from '../../config/env';
import type {
  AuthUser,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from './types';

interface StateWithToken {
  auth: { token: string | null };
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: AUTH_BASE_URL,
  timeout: 15000,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as StateWithToken).auth.token;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    headers.set('Content-Type', 'application/json');
    return headers;
  },
});

/** Event emitted when the server rejects our token; the store wires this to a full logout. */
export const SESSION_REJECTED = 'auth/sessionRejected';

const baseQueryWith401: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extra,
) => {
  const result = await rawBaseQuery(args, api, extra);
  const url = typeof args === 'string' ? args : args.url;
  const status = result.error?.status;
  if ((status === 401 || status === 403) && !url.startsWith('/auth/login')) {
    api.dispatch({ type: SESSION_REJECTED });
  }
  return result;
};

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: baseQueryWith401,
  keepUnusedDataFor: 0,
  endpoints: (build) => ({
    login: build.mutation<LoginResponse, LoginRequest>({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body: { ...body, expiresInMins: SESSION_TTL_MINUTES },
      }),
    }),
    me: build.query<AuthUser, void>({
      query: () => '/auth/me',
    }),
    updateProfile: build.mutation<AuthUser, { id: number; firstName: string; lastName: string }>({
      // DummyJSON validates the request and echoes the result, but does not persist it.
      query: ({ id, ...body }) => ({ url: `/users/${id}`, method: 'PUT', body }),
    }),
    register: build.mutation<RegisterResponse, RegisterRequest>({
      // DummyJSON simulates this — the user is not actually persisted server-side.
      query: (body) => ({ url: '/users/add', method: 'POST', body }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useUpdateProfileMutation } = authApi;

export function toAuthUser(source: AuthUser): AuthUser {
  return {
    id: source.id,
    username: source.username,
    firstName: source.firstName,
    lastName: source.lastName,
    email: source.email,
    image: source.image,
  };
}
