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
import { SearchScreen } from '../src/features/books/screens/SearchScreen';
import favouritesReducer from '../src/features/favourites/favouriteSlice';
import * as connectivity from '../src/features/offline/useConnectivity';
import { ThemeProvider } from '../src/theme';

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

describe('Book Discovery, Details & Search', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('HomeScreen renders greeting, Continue Reading, genres, and toggles favourites', async () => {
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
          pageCount: 340,
        },
        {
          id: 'OL456W',
          title: 'The Hobbit',
          authors: ['J.R.R. Tolkien'],
          coverId: 67890,
          firstPublishYear: 1937,
          pageCount: 310,
        },
      ]),
    );

    const onSelectBook = jest.fn();

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <Provider store={store}>
          <ThemeProvider>
            <SafeAreaProvider initialMetrics={TEST_METRICS}>
              <HomeScreen onSelectBook={onSelectBook} />
            </SafeAreaProvider>
          </ThemeProvider>
        </Provider>,
      );
    });

    const textContent = renderer.root
      .findAllByType(Text)
      .map((node) => node.props.children)
      .flat()
      .join(' ');
    expect(textContent).toContain('Chapterly');
    expect(textContent).toContain('Recommended for you');
    expect(textContent).toContain('Pride and Prejudice');
    expect(textContent).toContain('The Hobbit');

    const gridFavButton = renderer.root.findByProps({ testID: 'book-grid-fav-OL456W' });
    await ReactTestRenderer.act(async () => {
      gridFavButton.props.onPress();
    });
    expect(store.getState().favourites.items.some((b) => b.id === 'OL456W')).toBe(true);

    const continueButton = renderer.root.findByProps({ testID: 'continue-reading-button' });
    await ReactTestRenderer.act(async () => {
      continueButton.props.onPress();
    });
    expect(store.getState().books.readingProgress.OL123W?.status).toBe('reading');
    expect(onSelectBook).toHaveBeenCalledWith('OL123W');
  });

  test('BookDetailsScreen renders synopsis Show More, stats, and offline download', async () => {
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
          pageCount: 340,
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

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <Provider store={store}>
          <ThemeProvider>
            <SafeAreaProvider initialMetrics={TEST_METRICS}>
              <BookDetailsScreen bookId="OL123W" onBack={jest.fn()} />
            </SafeAreaProvider>
          </ThemeProvider>
        </Provider>,
      );
    });

    const textContent = renderer.root
      .findAllByType(Text)
      .map((node) => node.props.children)
      .flat()
      .join(' ');
    expect(textContent).toContain('Synopsis');
    expect(textContent).toContain('A classic novel of manners.');
    expect(textContent).toContain('Classics');

    const offlineBtn = renderer.root.findByProps({ testID: 'details-offline-button' });
    await ReactTestRenderer.act(async () => {
      offlineBtn.props.onPress();
    });
    expect(store.getState().books.downloadedIds).toContain('OL123W');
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
          <ThemeProvider>
            <SafeAreaProvider initialMetrics={TEST_METRICS}>
              <HomeScreen onSelectBook={jest.fn()} />
            </SafeAreaProvider>
          </ThemeProvider>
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

  test('SearchScreen renders recent chips, Top Book Search, and Top Authors Search', async () => {
    jest.spyOn(connectivity, 'useConnectivity').mockReturnValue({
      isOnline: false,
      isOffline: true,
    });

    const store = createTestStore();
    store.dispatch(
      setBooks([
        {
          id: 'OL777W',
          title: 'Dune',
          authors: ['Frank Herbert'],
          coverId: 77777,
          firstPublishYear: 1965,
        },
      ]),
    );

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <Provider store={store}>
          <ThemeProvider>
            <SafeAreaProvider initialMetrics={TEST_METRICS}>
              <SearchScreen onSelectBook={jest.fn()} />
            </SafeAreaProvider>
          </ThemeProvider>
        </Provider>,
      );
    });

    const textContent = renderer.root
      .findAllByType(Text)
      .map((node) => node.props.children)
      .flat()
      .join(' ');
    expect(textContent).toContain('Top Book Search');
    expect(textContent).toContain('Top Authors Search');
    expect(textContent).toContain('Dune');
    expect(textContent).toContain('Frank Herbert');

    const clearAll = renderer.root.findByProps({ testID: 'search-clear-all' });
    await ReactTestRenderer.act(async () => {
      clearAll.props.onPress();
    });
    expect(store.getState().books.recentSearches).toHaveLength(0);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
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
