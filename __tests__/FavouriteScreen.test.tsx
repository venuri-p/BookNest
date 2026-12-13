import { configureStore } from '@reduxjs/toolkit';
import React from 'react';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import ReactTestRenderer from 'react-test-renderer';
import authReducer from '../src/features/auth/authSlice';
import booksReducer from '../src/features/books/booksSlice';
import favouritesReducer, { restoreFavourites } from '../src/features/favourites/favouriteSlice';
import { FavouriteScreen } from '../src/features/favourites/screens/FavouriteScreen';
import * as connectivity from '../src/features/offline/useConnectivity';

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
    },
  });
}

describe('FavouriteScreen', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('renders empty state and triggers onExploreBooks', async () => {
    jest.spyOn(connectivity, 'useConnectivity').mockReturnValue({
      isOnline: true,
      isOffline: false,
    });

    const store = createTestStore();
    const onExploreBooks = jest.fn();

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <Provider store={store}>
          <SafeAreaProvider initialMetrics={TEST_METRICS}>
            <FavouriteScreen onSelectBook={jest.fn()} onExploreBooks={onExploreBooks} />
          </SafeAreaProvider>
        </Provider>,
      );
    });

    const textContent = renderer.root
      .findAllByType(Text)
      .map((node) => node.props.children)
      .flat()
      .join(' ');
    expect(textContent).toContain('YOUR READING LIST');
    expect(textContent).toContain('My Library');
    expect(textContent).toContain('Your shelf is empty');

    const exploreBtn = renderer.root.findByProps({ testID: 'favourites-explore-button' });
    await ReactTestRenderer.act(async () => {
      exploreBtn.props.onPress();
    });
    expect(onExploreBooks).toHaveBeenCalledTimes(1);
  });

  test('renders saved books, navigates to details, and toggles favourite removal', async () => {
    jest.spyOn(connectivity, 'useConnectivity').mockReturnValue({
      isOnline: true,
      isOffline: false,
    });

    const store = createTestStore();
    store.dispatch(
      restoreFavourites([
        {
          id: 'OL123W',
          title: 'The Midnight Library',
          authors: ['Matt Haig'],
          coverId: 11111,
          firstPublishYear: 2020,
        },
        {
          id: 'OL456W',
          title: 'The Night Circus',
          authors: ['Erin Morgenstern'],
          coverId: 22222,
          firstPublishYear: 2011,
        },
      ]),
    );

    const onSelectBook = jest.fn();
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <Provider store={store}>
          <SafeAreaProvider initialMetrics={TEST_METRICS}>
            <FavouriteScreen onSelectBook={onSelectBook} onExploreBooks={jest.fn()} />
          </SafeAreaProvider>
        </Provider>,
      );
    });

    const textContent = renderer.root
      .findAllByType(Text)
      .map((node) => node.props.children)
      .flat()
      .join(' ');
    expect(textContent).toContain('2 saved books to come back to.');
    expect(textContent).toContain('The Midnight Library');
    expect(textContent).toContain('The Night Circus');

    const card = renderer.root.findByProps({ testID: 'book-grid-card-OL123W' });
    await ReactTestRenderer.act(async () => {
      card.props.onPress();
    });
    expect(onSelectBook).toHaveBeenCalledWith('OL123W');

    const removeBtn = renderer.root.findByProps({ testID: 'book-grid-fav-OL123W' });
    await ReactTestRenderer.act(async () => {
      removeBtn.props.onPress();
    });
    expect(store.getState().favourites.items).toHaveLength(1);
    expect(store.getState().favourites.items[0].id).toBe('OL456W');
  });
});
