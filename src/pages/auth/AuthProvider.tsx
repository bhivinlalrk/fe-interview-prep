import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode
} from 'react';
import { fetchMe, login as loginRequest } from 'pages/auth/authApi';
import { REFRESH_TOKEN_KEY } from 'pages/auth/constants';
import { onSessionExpired, tokenStore } from 'pages/auth/tokenStore';
import type { AuthStatus, User } from 'pages/auth/types';

interface AuthState {
  status: AuthStatus;
  user: User | null;
  /** True when the user was logged out because the session could not be refreshed. */
  expired: boolean;
}

interface AuthContextValue extends AuthState {
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const ANONYMOUS: AuthState = { status: 'anonymous', user: null, expired: false };

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  // Known synchronously on the first render: with a refresh token we are
  // 'restoring' (show a splash), so the login page never flashes.
  const [state, setState] = useState<AuthState>(() => (
    tokenStore.getRefreshToken() ? { status: 'restoring', user: null, expired: false } : ANONYMOUS
  ));

  // Loads the user for the stored refresh token. Starting a new restore aborts
  // the previous one, so only the latest result is applied.
  const restoreRef = useRef<AbortController | null>(null);
  const restore = useCallback(() => {
    restoreRef.current?.abort();
    const controller = new AbortController();
    restoreRef.current = controller;
    fetchMe(controller.signal)
      .then((user) => { if (!controller.signal.aborted) setState({ status: 'authenticated', user, expired: false }); })
      .catch(() => { if (!controller.signal.aborted) setState(ANONYMOUS); });
  }, []);

  // Restore the session after a reload.
  useEffect(() => {
    if (tokenStore.getRefreshToken()) restore();
    return () => restoreRef.current?.abort();
  }, [restore]);

  // A failed refresh anywhere in the app logs the user out here.
  useEffect(() => onSessionExpired(() => {
    setState({ status: 'anonymous', user: null, expired: true });
  }), []);

  // Follow other tabs. Logging out there removes the refresh token (or
  // `localStorage.clear()` wipes everything: key is null). Logging in there,
  // possibly as someone else, stores a new one: drop our access token and
  // load the user that token belongs to.
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key !== null && e.key !== REFRESH_TOKEN_KEY) return;
      if (!tokenStore.getRefreshToken()) {
        restoreRef.current?.abort();
        tokenStore.clear();
        setState(ANONYMOUS);
        return;
      }
      if (e.key === REFRESH_TOKEN_KEY && e.newValue !== e.oldValue) {
        tokenStore.adoptStoredSession();
        setState({ status: 'restoring', user: null, expired: false });
        restore();
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [restore]);

  const login = useCallback(async (username: string, password: string) => {
    const user = await loginRequest(username, password);
    restoreRef.current?.abort(); // an older restore must not overwrite this login
    setState({ status: 'authenticated', user, expired: false });
  }, []);

  const logout = useCallback(() => {
    restoreRef.current?.abort();
    tokenStore.clear();
    setState(ANONYMOUS);
  }, []);

  const value = useMemo(() => ({ ...state, login, logout }), [state, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};
