import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { Book, BookDetails } from './books.types';

interface BooksState {
  items: Book[];
  details: Record<string, BookDetails>;
  queries: Record<string, Book[]>;
}

const initialState: BooksState = {
  items: [],
  details: {},
  queries: {},
};

const booksSlice = createSlice({
  name: 'books',
  initialState,

  reducers: {
    setBooks(state, action: PayloadAction<Book[]>) {
      state.items = action.payload;
    },

    cacheQueryBooks(state, action: PayloadAction<{ queryKey: string; books: Book[] }>) {
      const { queryKey, books } = action.payload;
      if (!state.queries) {
        state.queries = {};
      }
      state.queries[queryKey] = books;

      const existingIds = new Set(state.items.map((item) => item.id));
      for (const book of books) {
        if (!existingIds.has(book.id)) {
          state.items.push(book);
          existingIds.add(book.id);
        }
      }
    },

    saveBookDetails(state, action: PayloadAction<BookDetails>) {
      state.details[action.payload.id] = action.payload;
    },

    restoreBooks(state, action: PayloadAction<Partial<BooksState>>) {
      state.items = action.payload.items ?? [];
      state.details = action.payload.details ?? {};
      state.queries = action.payload.queries ?? {};
    },
  },
});

export const { setBooks, cacheQueryBooks, saveBookDetails, restoreBooks } = booksSlice.actions;

export default booksSlice.reducer;
