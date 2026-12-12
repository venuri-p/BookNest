import {
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';

import type { Book, BookDetails } from './books.types';

interface BooksState {
  items: Book[];
  details: Record<string, BookDetails>;
}

const initialState: BooksState = {
  items: [],
  details: {},
};

const booksSlice = createSlice({
  name: 'books',
  initialState,

  reducers: {
    setBooks(state, action: PayloadAction<Book[]>) {
      state.items = action.payload;
    },

    saveBookDetails(
      state,
      action: PayloadAction<BookDetails>,
    ) {
      state.details[action.payload.id] = action.payload;
    },

    restoreBooks(
      state,
      action: PayloadAction<BooksState>,
    ) {
      state.items = action.payload.items;
      state.details = action.payload.details;
    },
  },
});

export const {
  setBooks,
  saveBookDetails,
  restoreBooks,
} = booksSlice.actions;

export default booksSlice.reducer;