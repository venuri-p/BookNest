import { store, type RootState } from './store';

import { loadData, saveData, STORAGE_KEYS } from '../services/storage';

import { restoreBooks } from '../features/books/booksSlice';

import { restoreFavourites } from '../features/favourites/favouriteSlice';

export async function hydrateStore() {
  const [books, favourites] = await Promise.allSettled([
    loadData<RootState['books']>(STORAGE_KEYS.BOOKS),
    loadData<RootState['favourites']['items']>(STORAGE_KEYS.FAVOURITES),
  ]);

  if (books.status === 'fulfilled' && books.value) {
    store.dispatch(restoreBooks(books.value));
  }

  if (favourites.status === 'fulfilled' && favourites.value) {
    store.dispatch(restoreFavourites(favourites.value));
  }

  if (books.status === 'rejected' || favourites.status === 'rejected') {
    console.warn('Some cached data could not be restored.');
  }
}

export function startPersistence() {
  let previousBooks = store.getState().books;
  let previousFavourites = store.getState().favourites;

  let pending = Promise.resolve();

  return store.subscribe(() => {
    const { books, favourites } = store.getState();

    if (books !== previousBooks) {
      previousBooks = books;

      pending = pending
        .then(() => saveData(STORAGE_KEYS.BOOKS, books))
        .catch((error) => {
          console.warn('Book cache failed', error);
        });
    }

    if (favourites !== previousFavourites) {
      previousFavourites = favourites;

      pending = pending
        .then(() => saveData(STORAGE_KEYS.FAVOURITES, favourites.items))
        .catch((error) => {
          console.warn('Favourite cache failed', error);
        });
    }
  });
}
