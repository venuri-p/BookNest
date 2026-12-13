import { useEffect, type PropsWithChildren } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { authApi } from './api/authApi';
import { setCredentials, setOffline, setUnauthenticated } from './authSlice';
import {
  clearSession,
  getLocalUserByToken,
  getSession,
  isLocalAccessToken,
  saveSession,
} from './storage/authStorage';

function getErrorStatus(error: unknown): number | string | undefined {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    return (error as { status?: number | string }).status;
  }
  return undefined;
}

function isInvalidTokenError(error: unknown, includeBadRequest = false): boolean {
  const status = getErrorStatus(error);
  if (status === 401 || status === 403) {
    return true;
  }
  return includeBadRequest && status === 400;
}

export function AuthBootstrap({ children }: PropsWithChildren) {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.auth.status);

  useEffect(() => {
    if (status !== 'checking') {
      return;
    }

    let active = true;

    async function fetchUser(accessToken: string) {
      return dispatch(
        authApi.endpoints.getCurrentUser.initiate(accessToken, {
          forceRefetch: true,
          subscribe: false,
        }),
      );
    }

    async function restoreSession() {
      try {
        const session = await getSession();

        if (!session) {
          if (active) dispatch(setUnauthenticated());
          return;
        }

        if (isLocalAccessToken(session.accessToken)) {
          const localUser = await getLocalUserByToken(session.accessToken);
          if (!active) return;

          if (localUser) {
            dispatch(setCredentials(localUser));
          } else {
            await clearSession();
            dispatch(setUnauthenticated());
          }
          return;
        }

        const result = await fetchUser(session.accessToken);

        if (!active) return;

        if ('data' in result && result.data) {
          dispatch(setCredentials(result.data));
          return;
        }

        if ('error' in result && isInvalidTokenError(result.error)) {
          const refreshResult = await dispatch(
            authApi.endpoints.refreshSession.initiate({
              refreshToken: session.refreshToken,
            }),
          );

          if (!active) return;

          if ('data' in refreshResult && refreshResult.data) {
            await saveSession(refreshResult.data);
            const retryResult = await fetchUser(refreshResult.data.accessToken);

            if (!active) return;

            if ('data' in retryResult && retryResult.data) {
              dispatch(setCredentials(retryResult.data));
              return;
            }

            if ('error' in retryResult && isInvalidTokenError(retryResult.error)) {
              await clearSession();
              dispatch(setUnauthenticated());
              return;
            }

            dispatch(setOffline());
            return;
          }

          if ('error' in refreshResult && isInvalidTokenError(refreshResult.error, true)) {
            await clearSession();
            dispatch(setUnauthenticated());
            return;
          }

          dispatch(setOffline());
          return;
        }

        // Network or transient server error: keep the stored session intact.
        dispatch(setOffline());
      } catch {
        if (active) {
          dispatch(setOffline());
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, [dispatch, status]);

  return <>{children}</>;
}
