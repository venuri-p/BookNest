import { configureStore } from '@reduxjs/toolkit';
import React from 'react';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import ReactTestRenderer from 'react-test-renderer';
import { booksApi } from '../src/api/booksApi';
import authReducer from '../src/features/auth/authSlice';
import booksReducer, {
  cacheQueryBooks,
  saveBookDetails,
  setBooks,
} from '../src/features/books/booksSlice';
import { BookDetailsScreen } from '../src/features/books/screens/BookDetailsScreen';
import { HomeScreen } from '../src/features/books/screens/HomeScreen';
import * as connectivity from '../src/features/offline/useConnectivity';
import favouritesReducer from '../src/features/favourites/favouriteSlice';

const TEST_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

function createTestStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      books: booksReducer,
      favourites: favouritesReducer,
      [booksApi.reducerPath]: booksApi.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(booksApi.middleware),
  });
}

describe('Book Discovery & Details', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('HomeScreen renders Open Library books, toggles favourites, and navigates to details', async () => {
    jest.spyOn(connectivity, 'useConnectivity').mockReturnValue({
      isOnline: false,
      isOffline: true,
    });

    const store = createTestStore();
    store.dispatch(
      setBooks([
        {
          id: 'OL123W',
          title: 'Pride and Prejudice',
          authors: ['Jane Austen'],
          coverId: 12345,
          firstPublishYear: 1813,
        },
        {
          id: 'OL456W',
          title: 'The Hobbit',
          authors: ['J.R.R. Tolkien'],
          coverId: 67890,
          firstPublishYear: 1937,
        },
      ]),
    );

    const onSelectBook = jest.fn();

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <Provider store={store}>
          <SafeAreaProvider initialMetrics={TEST_METRICS}>
            <HomeScreen onSelectBook={onSelectBook} />
          </SafeAreaProvider>
        </Provider>,
      );
    });

    const textContent = renderer.root
      .findAllByType(Text)
      .map((node) => node.props.children)
      .flat()
      .join(' ');
    expect(textContent).toContain('FEATURED READ');
    expect(textContent).toContain('Browse by genre');
    expect(textContent).toContain('Recommended for you');
    expect(textContent).toContain('Pride and Prejudice');
    expect(textContent).toContain('The Hobbit');

    const gridFavButton = renderer.root.findByProps({ testID: 'book-grid-fav-OL456W' });
    await ReactTestRenderer.act(async () => {
      gridFavButton.props.onPress();
    });
    expect(store.getState().favourites.items.some((b) => b.id === 'OL456W')).toBe(true);

    const fantasyPill = renderer.root.findByProps({ testID: 'genre-pill-fantasy' });
    await ReactTestRenderer.act(async () => {
      fantasyPill.props.onPress();
    });

    const favButton = renderer.root.findByProps({ testID: 'featured-bookmark-button' });
    await ReactTestRenderer.act(async () => {
      favButton.props.onPress();
    });
    expect(store.getState().favourites.items).toHaveLength(2);
    expect(store.getState().favourites.items.some((b) => b.id === 'OL123W')).toBe(true);

    const exploreButton = renderer.root.findByProps({ testID: 'featured-explore-button' });
    await ReactTestRenderer.act(async () => {
      exploreButton.props.onPress();
    });
    expect(onSelectBook).toHaveBeenCalledWith('OL123W');
  });

  test('BookDetailsScreen renders Open Library description and genres', async () => {
    jest.spyOn(connectivity, 'useConnectivity').mockReturnValue({
      isOnline: false,
      isOffline: true,
    });

    const store = createTestStore();
    store.dispatch(
      setBooks([
        {
          id: 'OL123W',
          title: 'Pride and Prejudice',
          authors: ['Jane Austen'],
          coverId: 12345,
          firstPublishYear: 1813,
        },
      ]),
    );
    store.dispatch(
      saveBookDetails({
        id: 'OL123W',
        title: 'Pride and Prejudice',
        description: 'A classic novel of manners.',
        coverId: 12345,
        subjects: ['Fiction', 'Classics', 'Romance'],
      }),
    );

    const onBack = jest.fn();
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <Provider store={store}>
          <SafeAreaProvider initialMetrics={TEST_METRICS}>
            <BookDetailsScreen bookId="OL123W" onBack={onBack} />
          </SafeAreaProvider>
        </Provider>,
      );
    });

    const json = JSON.stringify(renderer.toJSON());
    expect(json).toContain('FROM THE CHAPTERLY SHELVES');
    expect(json).toContain('A classic novel of manners.');
    expect(json).toContain('Classics');
  });

  test('HomeScreen returns cached genre results when offline', async () => {
    jest.spyOn(connectivity, 'useConnectivity').mockReturnValue({
      isOnline: false,
      isOffline: true,
    });

    const store = createTestStore();
    store.dispatch(
      cacheQueryBooks({
        queryKey: 'genre:fantasy',
        books: [
          {
            id: 'OL999W',
            title: 'The Name of the Wind',
            authors: ['Patrick Rothfuss'],
            coverId: 99999,
            firstPublishYear: 2007,
          },
        ],
      }),
    );

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <Provider store={store}>
          <SafeAreaProvider initialMetrics={TEST_METRICS}>
            <HomeScreen onSelectBook={jest.fn()} />
          </SafeAreaProvider>
        </Provider>,
      );
    });

    const fantasyPill = renderer.root.findByProps({ testID: 'genre-pill-fantasy' });
    await ReactTestRenderer.act(async () => {
      fantasyPill.props.onPress();
    });

    const textContent = renderer.root
      .findAllByType(Text)
      .map((node) => node.props.children)
      .flat()
      .join(' ');
    expect(textContent).toContain('The Name of the Wind');
  });
});
