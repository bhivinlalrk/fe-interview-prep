import type { TypeGuard } from 'common/types';
import { API_PATHS } from 'pages/auth/constants';
import { ApiError, SessionExpiredError } from 'pages/auth/errors';
import { isErrorBody, isRefreshResponse } from 'pages/auth/guards';
import { notifySessionExpired, tokenStore } from 'pages/auth/tokenStore';

/** Visible in the dev panel; the Network tab is the real proof. */
export const authDiagnostics = { refreshCalls: 0 };

const toUrl = (path: string) => new URL(path, window.location.origin).toString();

const readMessage = async (res: Response): Promise<string> => {
  const body: unknown = await res.json().catch(() => null);
  return isErrorBody(body) ? body.message : `Request failed (${res.status})`;
};

const endSession = () => {
  tokenStore.clear();
  notifySessionExpired();
};

/** Statuses that mean the refresh token itself is bad, so the session is over. */
const REJECTED_REFRESH = new Set([400, 401, 403]);

/**
 * The session changed (logout, a new login, another tab) while we were waiting.
 * Whatever we got belongs to the old session: drop it, and leave the new
 * session alone (no endSession, which would log it out).
 */
const assertSameSession = (session: number) => {
  if (tokenStore.getSessionId() !== session) throw new SessionExpiredError();
};

const requestNewAccessToken = async (session: number): Promise<string> => {
  const refreshToken = tokenStore.getRefreshToken();
  if (!refreshToken) {
    endSession();
    throw new SessionExpiredError();
  }
  authDiagnostics.refreshCalls += 1;
  // A network error here is rethrown as is: being offline is not a reason to log out.
  const res = await fetch(toUrl(API_PATHS.refresh), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken })
  });
  assertSameSession(session);
  if (REJECTED_REFRESH.has(res.status)) {
    endSession();
    throw new SessionExpiredError();
  }
  // A 5xx is the server's problem, not the session's: report it and stay logged in.
  if (!res.ok) throw new ApiError(res.status, await readMessage(res));
  const body: unknown = await res.json().catch(() => null);
  assertSameSession(session);
  if (!isRefreshResponse(body)) throw new ApiError(res.status, 'Unexpected response from server');
  tokenStore.setAccessToken(body.accessToken);
  return body.accessToken;
};

let inFlight: { session: number; promise: Promise<string> } | null = null;

/**
 * Single-flight refresh: while one refresh is running, every caller in the same
 * session gets the same promise, so N requests failing together cause exactly
 * one refresh call. A refresh from an older session is never shared.
 */
export const refreshAccessToken = (): Promise<string> => {
  const session = tokenStore.getSessionId();
  if (inFlight?.session === session) return inFlight.promise;
  const current = {
    session,
    promise: requestNewAccessToken(session).finally(() => {
      if (inFlight === current) inFlight = null;
    })
  };
  inFlight = current;
  return current.promise;
};

/**
 * fetch + bearer token + transparent recovery from an expired access token:
 * on 401 it refreshes (shared) and retries the request once.
 * `init.signal` aborts this request (and its retry) but never the shared refresh,
 * because other requests may be waiting on that refresh.
 */
export const apiFetch = async <T>(path: string, isValid: TypeGuard<T>, init: RequestInit = {}): Promise<T> => {
  const session = tokenStore.getSessionId();
  const send = (token: string | null) => {
    // `new Headers` accepts every HeadersInit form (object, Headers, [key, value][]);
    // spreading would silently drop the last two.
    const headers = new Headers(init.headers);
    // Only when there is a body: a JSON content type on a GET forces a CORS preflight.
    if (init.body != null && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return fetch(toUrl(path), { ...init, headers });
  };

  let token = tokenStore.getAccessToken();
  // After a reload only the refresh token survives: get an access token first.
  if (!token && tokenStore.getRefreshToken()) token = await refreshAccessToken();

  let res = await send(token);
  if (res.status === 401) {
    assertSameSession(session);
    const current = tokenStore.getAccessToken();
    // If another request already refreshed while this one was in flight, reuse its token.
    const fresh = current && current !== token ? current : await refreshAccessToken();
    res = await send(fresh);
    if (res.status === 401) {
      assertSameSession(session);
      endSession();
      throw new SessionExpiredError();
    }
  }

  if (!res.ok) throw new ApiError(res.status, await readMessage(res));
  const body: unknown = await res.json().catch(() => null);
  if (!isValid(body)) throw new ApiError(res.status, 'Unexpected response from server');
  return body;
};

export { ApiError, SessionExpiredError };

/** For tests: forget any in-flight refresh between cases. */
export const resetApiClient = () => {
  inFlight = null;
  authDiagnostics.refreshCalls = 0;
};
