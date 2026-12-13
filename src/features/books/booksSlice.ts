import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { Book, BookDetails, ReadingEntry } from './books.types';

interface BooksState {
  items: Book[];
  details: Record<string, BookDetails>;
  queries: Record<string, Book[]>;
  readingProgress: Record<string, ReadingEntry>;
  downloadedIds: string[];
  recentSearches: string[];
  autoCacheOffline: boolean;
}

const initialState: BooksState = {
  items: [],
  details: {},
  queries: {},
  readingProgress: {},
  downloadedIds: [],
  recentSearches: ['Fantasy', 'Fiction', 'Mystery'],
  autoCacheOffline: true,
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

    startOrAdvanceReading(state, action: PayloadAction<{ book: Book; pageIncrement?: number }>) {
      if (!state.readingProgress) {
        state.readingProgress = {};
      }
      const { book, pageIncrement = 35 } = action.payload;
      const existing = state.readingProgress[book.id];
      const totalPages = existing?.totalPages ?? book.pageCount ?? 320;
      const nextPage = Math.min(totalPages, (existing?.currentPage ?? 0) + pageIncrement);
      state.readingProgress[book.id] = {
        book,
        currentPage: nextPage,
        totalPages,
        status: nextPage >= totalPages ? 'completed' : 'reading',
        updatedAt: new Date().toISOString(),
      };
    },

    markBookCompleted(state, action: PayloadAction<Book>) {
      if (!state.readingProgress) {
        state.readingProgress = {};
      }
      const book = action.payload;
      const totalPages = state.readingProgress[book.id]?.totalPages ?? book.pageCount ?? 320;
      state.readingProgress[book.id] = {
        book,
        currentPage: totalPages,
        totalPages,
        status: 'completed',
        updatedAt: new Date().toISOString(),
      };
    },

    toggleOfflineDownload(state, action: PayloadAction<string>) {
      if (!state.downloadedIds) {
        state.downloadedIds = [];
      }
      const id = action.payload;
      if (state.downloadedIds.includes(id)) {
        state.downloadedIds = state.downloadedIds.filter((item) => item !== id);
      } else {
        state.downloadedIds.push(id);
      }
    },

    addRecentSearch(state, action: PayloadAction<string>) {
      if (!state.recentSearches) {
        state.recentSearches = [];
      }
      const trimmed = action.payload.trim();
      if (!trimmed) return;
      state.recentSearches = [
        trimmed,
        ...state.recentSearches.filter((q) => q.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, 8);
    },

    removeRecentSearch(state, action: PayloadAction<string>) {
      if (!state.recentSearches) return;
      state.recentSearches = state.recentSearches.filter((q) => q !== action.payload);
    },

    clearRecentSearches(state) {
      state.recentSearches = [];
    },

    toggleAutoCacheOffline(state) {
      state.autoCacheOffline = !state.autoCacheOffline;
    },

    restoreBooks(state, action: PayloadAction<Partial<BooksState>>) {
      state.items = action.payload.items ?? [];
      state.details = action.payload.details ?? {};
      state.queries = action.payload.queries ?? {};
      state.readingProgress = action.payload.readingProgress ?? {};
      state.downloadedIds = action.payload.downloadedIds ?? [];
      state.recentSearches = action.payload.recentSearches ?? ['Fantasy', 'Fiction', 'Mystery'];
      state.autoCacheOffline = action.payload.autoCacheOffline ?? true;
    },
  },
});

export const {
  setBooks,
  cacheQueryBooks,
  saveBookDetails,
  startOrAdvanceReading,
  markBookCompleted,
  toggleOfflineDownload,
  addRecentSearch,
  removeRecentSearch,
  clearRecentSearches,
  toggleAutoCacheOffline,
  restoreBooks,
} = booksSlice.actions;

export default booksSlice.reducer;
