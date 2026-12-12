import { useEffect, type PropsWithChildren } from 'react';
import { useAppDispatch } from '../../app/hooks';
import { authApi } from './api/authApi';
import { setCredentials, setUnauthenticated } from './authSlice';
import { clearSession, getSession } from './storage/authStorage';

export function AuthBootstrap({ children }: PropsWithChildren) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const session = await getSession();

        if (!session) {
          if (active) dispatch(setUnauthenticated());
          return;
        }

        const request = dispatch(
          authApi.endpoints.getCurrentUser.initiate(
            session.accessToken,
            { forceRefetch: true, subscribe: false },
          ),
        );

        const result = await request;

        if (!active) return;

        if ('data' in result && result.data) {
          dispatch(setCredentials(result.data));
        } else {
          // For this initial implementation, a failed
          // verification requires the user to sign in again.
          await clearSession();
          dispatch(setUnauthenticated());
        }
      } catch {
        if (active) {
          dispatch(setUnauthenticated());
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, [dispatch]);

  return <>{children}</>;
}
