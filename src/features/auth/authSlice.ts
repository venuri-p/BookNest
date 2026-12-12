import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthUser } from './types';

type AuthStatus = 'checking' | 'authenticated' | 'unauthenticated' | 'offline';

type AuthState = {
  user: AuthUser | null;
  status: AuthStatus;
};

const initialState: AuthState = {
  user: null,
  status: 'checking',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload;
      state.status = 'authenticated';
    },

    setUnauthenticated: (state) => {
      state.user = null;
      state.status = 'unauthenticated';
    },

    setOffline: (state) => {
      state.user = null;
      state.status = 'offline';
    },

    retrySessionCheck: (state) => {
      state.status = 'checking';
    },
  },
});

export const { setCredentials, setUnauthenticated, setOffline, retrySessionCheck } =
  authSlice.actions;

export default authSlice.reducer;
