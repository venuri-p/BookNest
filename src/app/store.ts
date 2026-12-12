import { configureStore } from '@reduxjs/toolkit';

import { baseApi } from '../api/baseApi';
import { booksApi } from '../api/booksApi';
import { authApi } from '../features/auth/api/authApi';
import authReducer from '../features/auth/authSlice';
import booksReducer from '../features/books/booksSlice';
import favouritesReducer from '../features/favourites/favouriteSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    books: booksReducer,
    favourites: favouritesReducer,
    [baseApi.reducerPath]: baseApi.reducer,
    [authApi.reducerPath]: authApi.reducer,
    [booksApi.reducerPath]: booksApi.reducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware, authApi.middleware, booksApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
