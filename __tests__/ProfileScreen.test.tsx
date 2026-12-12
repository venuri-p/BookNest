import { configureStore } from '@reduxjs/toolkit';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import ReactTestRenderer from 'react-test-renderer';
import { authApi } from '../src/features/auth/api/authApi';
import authReducer, { setCredentials } from '../src/features/auth/authSlice';
import { ProfileScreen } from '../src/features/auth/screens/ProfileScreen';
import * as authStorage from '../src/features/auth/storage/authStorage';
import booksReducer from '../src/features/books/booksSlice';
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
      [authApi.reducerPath]: authApi.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(authApi.middleware),
  });
}

describe('ProfileScreen', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('renders user info and performs 4-step logout', async () => {
    const store = createTestStore();
    store.dispatch(
      setCredentials({
        id: 1,
        username: 'emilys',
        email: 'emily@example.com',
        firstName: 'Emily',
        lastName: 'Johnson',
      }),
    );

    const clearSpy = jest.spyOn(authStorage, 'clearSession').mockResolvedValue();
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const onLoggedOut = jest.fn();

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <Provider store={store}>
          <SafeAreaProvider initialMetrics={TEST_METRICS}>
            <ProfileScreen onLoggedOut={onLoggedOut} />
          </SafeAreaProvider>
        </Provider>,
      );
    });

    const json = JSON.stringify(renderer.toJSON());
    expect(json).toContain('YOUR READING ROOM');
    expect(json).toContain('Profile');
    expect(json).toContain('Emily Johnson');
    expect(json).toContain('@emilys');

    const logoutBtn = renderer.root.findByProps({ testID: 'profile-logout-button' });
    await ReactTestRenderer.act(async () => {
      await logoutBtn.props.onPress();
    });

    expect(clearSpy).toHaveBeenCalledTimes(1);
    expect(dispatchSpy).toHaveBeenCalledWith(authApi.util.resetApiState());
    expect(store.getState().auth.status).toBe('unauthenticated');
    expect(store.getState().auth.user).toBeNull();
    expect(onLoggedOut).toHaveBeenCalledTimes(1);
  });

  test('does not log out when clearSession fails', async () => {
    const store = createTestStore();
    store.dispatch(
      setCredentials({
        id: 1,
        username: 'emilys',
        email: 'emily@example.com',
        firstName: 'Emily',
        lastName: 'Johnson',
      }),
    );

    jest.spyOn(authStorage, 'clearSession').mockRejectedValue(new Error('Storage failure'));
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const onLoggedOut = jest.fn();

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <Provider store={store}>
          <SafeAreaProvider initialMetrics={TEST_METRICS}>
            <ProfileScreen onLoggedOut={onLoggedOut} />
          </SafeAreaProvider>
        </Provider>,
      );
    });

    const logoutBtn = renderer.root.findByProps({ testID: 'profile-logout-button' });
    await ReactTestRenderer.act(async () => {
      await logoutBtn.props.onPress();
    });

    const json = JSON.stringify(renderer.toJSON());
    expect(json).toContain('Could not clear your session. Please try again.');
    expect(dispatchSpy).not.toHaveBeenCalledWith(authApi.util.resetApiState());
    expect(store.getState().auth.status).toBe('authenticated');
    expect(onLoggedOut).not.toHaveBeenCalled();
  });
});
