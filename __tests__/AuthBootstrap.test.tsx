import { configureStore } from '@reduxjs/toolkit';
import React from 'react';
import { Provider } from 'react-redux';
import ReactTestRenderer from 'react-test-renderer';
import { authApi } from '../src/features/auth/api/authApi';
import { AuthBootstrap } from '../src/features/auth/AuthBootstrap';
import authReducer from '../src/features/auth/authSlice';
import * as authStorage from '../src/features/auth/storage/authStorage';

function createTestStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      [authApi.reducerPath]: authApi.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(authApi.middleware),
  });
}

describe('AuthBootstrap', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('preserves stored session and sets offline status on network failure', async () => {
    jest.spyOn(authStorage, 'getSession').mockResolvedValue({
      accessToken: 'expired-or-valid-token',
      refreshToken: 'refresh-token',
    });
    const clearSpy = jest.spyOn(authStorage, 'clearSession').mockResolvedValue();

    const store = createTestStore();
    jest.spyOn(authApi.endpoints.getCurrentUser, 'initiate').mockImplementation(
      () =>
        (() =>
          Promise.resolve({
            error: { status: 'FETCH_ERROR', error: 'Network request failed' },
          })) as unknown as ReturnType<typeof authApi.endpoints.getCurrentUser.initiate>,
    );

    await ReactTestRenderer.act(async () => {
      ReactTestRenderer.create(
        <Provider store={store}>
          <AuthBootstrap />
        </Provider>,
      );
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(clearSpy).not.toHaveBeenCalled();
    expect(store.getState().auth.status).toBe('offline');
  });

  test('refreshes expired access token and saves new session', async () => {
    jest.spyOn(authStorage, 'getSession').mockResolvedValue({
      accessToken: 'old-access',
      refreshToken: 'old-refresh',
    });
    const saveSpy = jest.spyOn(authStorage, 'saveSession').mockResolvedValue();
    const clearSpy = jest.spyOn(authStorage, 'clearSession').mockResolvedValue();

    const store = createTestStore();
    const getUserSpy = jest
      .spyOn(authApi.endpoints.getCurrentUser, 'initiate')
      .mockImplementationOnce(
        () =>
          (() =>
            Promise.resolve({
              error: { status: 401, data: { message: 'Token expired' } },
            })) as unknown as ReturnType<typeof authApi.endpoints.getCurrentUser.initiate>,
      )
      .mockImplementationOnce(
        () =>
          (() =>
            Promise.resolve({
              data: {
                id: 1,
                username: 'emilys',
                email: 'emily@example.com',
                firstName: 'Emily',
                lastName: 'Johnson',
              },
            })) as unknown as ReturnType<typeof authApi.endpoints.getCurrentUser.initiate>,
      );

    jest.spyOn(authApi.endpoints.refreshSession, 'initiate').mockImplementation(
      () =>
        (() =>
          Promise.resolve({
            data: { accessToken: 'new-access', refreshToken: 'new-refresh' },
          })) as unknown as ReturnType<typeof authApi.endpoints.refreshSession.initiate>,
    );

    await ReactTestRenderer.act(async () => {
      ReactTestRenderer.create(
        <Provider store={store}>
          <AuthBootstrap />
        </Provider>,
      );
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(getUserSpy).toHaveBeenCalledTimes(2);
    expect(saveSpy).toHaveBeenCalledWith({
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
    });
    expect(clearSpy).not.toHaveBeenCalled();
    expect(store.getState().auth.status).toBe('authenticated');
    expect(store.getState().auth.user?.username).toBe('emilys');
  });

  test('clears stored session when refresh token is invalid', async () => {
    jest.spyOn(authStorage, 'getSession').mockResolvedValue({
      accessToken: 'old-access',
      refreshToken: 'bad-refresh',
    });
    const clearSpy = jest.spyOn(authStorage, 'clearSession').mockResolvedValue();

    const store = createTestStore();
    jest.spyOn(authApi.endpoints.getCurrentUser, 'initiate').mockImplementation(
      () =>
        (() =>
          Promise.resolve({
            error: { status: 401, data: { message: 'Token expired' } },
          })) as unknown as ReturnType<typeof authApi.endpoints.getCurrentUser.initiate>,
    );
    jest.spyOn(authApi.endpoints.refreshSession, 'initiate').mockImplementation(
      () =>
        (() =>
          Promise.resolve({
            error: { status: 401, data: { message: 'Invalid refresh token' } },
          })) as unknown as ReturnType<typeof authApi.endpoints.refreshSession.initiate>,
    );

    await ReactTestRenderer.act(async () => {
      ReactTestRenderer.create(
        <Provider store={store}>
          <AuthBootstrap />
        </Provider>,
      );
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(clearSpy).toHaveBeenCalledTimes(1);
    expect(store.getState().auth.status).toBe('unauthenticated');
  });

  test('restores locally registered user session without calling /auth/me', async () => {
    jest.spyOn(authStorage, 'getSession').mockResolvedValue({
      accessToken: 'local-user:99',
      refreshToken: 'local-refresh:99',
    });
    jest.spyOn(authStorage, 'getLocalUserByToken').mockResolvedValue({
      id: 99,
      username: 'newreader',
      email: 'new@example.com',
      firstName: 'New',
      lastName: 'Reader',
    });
    const getUserSpy = jest.spyOn(authApi.endpoints.getCurrentUser, 'initiate');

    const store = createTestStore();

    await ReactTestRenderer.act(async () => {
      ReactTestRenderer.create(
        <Provider store={store}>
          <AuthBootstrap />
        </Provider>,
      );
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(getUserSpy).not.toHaveBeenCalled();
    expect(store.getState().auth.status).toBe('authenticated');
    expect(store.getState().auth.user?.username).toBe('newreader');
  });
});
