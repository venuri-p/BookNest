import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import type {
  AuthUser,
  LoginRequest,
  LoginResponse,
  RefreshRequest,
  RefreshResponse,
  RegisterRequest,
  RegisterResponse,
} from '../types';

export const authApi = createApi({
  reducerPath: 'authApi',

  baseQuery: fetchBaseQuery({
    baseUrl: 'https://dummyjson.com',
  }),

  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),

    register: builder.mutation<RegisterResponse, RegisterRequest>({
      query: (user) => ({
        url: '/users/add',
        method: 'POST',
        body: user,
      }),
    }),

    getCurrentUser: builder.query<AuthUser, string>({
      query: (accessToken) => ({
        url: '/auth/me',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }),
    }),

    refreshSession: builder.mutation<RefreshResponse, RefreshRequest>({
      query: (body) => ({
        url: '/auth/refresh',
        method: 'POST',
        body,
      }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation } = authApi;
