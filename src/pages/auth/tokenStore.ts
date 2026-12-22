import { REFRESH_TOKEN_KEY } from 'pages/auth/constants';

/**
 * Access token: memory only. It lives 30 s, so losing it on reload costs
 * one refresh call, and an XSS payload can't read it from storage.
 * Refresh token: localStorage, so a reload can restore the session. In a real
 * app this would be an httpOnly, SameSite cookie set by the server; a mock in
 * the browser can't set one, so this is the documented trade-off.
 */
let accessToken: string | null = null;
/**
 * Bumped on every login, logout and cross-tab switch. A refresh that started
 * in an older session must not store its token in the new one.
 */
let sessionId = 0;

type Listener = () => void;
const expiredListeners = new Set<Listener>();
const changeListeners = new Set<Listener>();
const emitChange = () => changeListeners.forEach((l) => l());

export const tokenStore = {
  /** For useSyncExternalStore: called whenever either token changes. */
  subscribe: (listener: Listener): (() => void) => {
    changeListeners.add(listener);
    return () => { changeListeners.delete(listener); };
  },
  getSessionId: () => sessionId,
  getAccessToken: () => accessToken,
  setAccessToken: (token: string) => {
    accessToken = token;
    emitChange();
  },
  getRefreshToken: (): string | null => {
    try {
      return window.localStorage.getItem(REFRESH_TOKEN_KEY);
    } catch {
      return null;
    }
  },
  setSession: (tokens: { accessToken: string; refreshToken: string }) => {
    sessionId += 1;
    accessToken = tokens.accessToken;
    try {
      window.localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
    } catch {
      // Storage blocked: the session still works until the page is reloaded.
    }
    emitChange();
  },
  /** Another tab stored a new refresh token: drop this tab's access token and follow it. */
  adoptStoredSession: () => {
    sessionId += 1;
    accessToken = null;
    emitChange();
  },
  clear: () => {
    sessionId += 1;
    accessToken = null;
    try {
      window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    } catch {
      // Nothing stored.
    }
    emitChange();
  }
};

/** Fired when the session can't be recovered (the refresh failed). */
export const onSessionExpired = (listener: Listener): (() => void) => {
  expiredListeners.add(listener);
  return () => { expiredListeners.delete(listener); };
};

export const notifySessionExpired = () => expiredListeners.forEach((l) => l());
