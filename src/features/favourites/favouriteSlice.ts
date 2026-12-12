import {
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';

import type { Book } from '../books/books.types';

interface FavouritesState {
  items: Book[];
}

const initialState: FavouritesState = {
  items: [],
};

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,

  reducers: {
    toggleFavourite(
      state,
      action: PayloadAction<Book>,
    ) {
      const book = action.payload;

      const exists = state.items.some(
        (item) => item.id === book.id,
      );

      if (exists) {
        state.items = state.items.filter(
          (item) => item.id !== book.id,
        );
      } else {
        state.items.push(book);
      }
    },

    restoreFavourites(
      state,
      action: PayloadAction<Book[]>,
    ) {
      state.items = action.payload;
    },
  },
});

export const {
  toggleFavourite,
  restoreFavourites,
} = favouritesSlice.actions;

export default favouritesSlice.reducer;