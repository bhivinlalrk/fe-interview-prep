import { isRecord, type TypeGuard } from 'common/types';
import { API_PATHS } from 'pages/auth/constants';
import { ApiError, SessionExpiredError } from 'pages/auth/errors';
import { notifySessionExpired, tokenStore } from 'pages/auth/tokenStore';

/** Visible in the dev panel; the Network tab is the real proof. */
export const authDiagnostics = { refreshCalls: 0 };

const toUrl = (path: string) => new URL(path, window.location.origin).toString();

const readMessage = async (res: Response): Promise<string> => {
  const body: unknown = await res.json().catch(() => null);
  return isRecord(body) && typeof body.message === 'string' ? body.message : `Request failed (${res.status})`;
};

const endSession = () => {
  tokenStore.clear();
  notifySessionExpired();
};

const requestNewAccessToken = async (): Promise<string> => {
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
  const body: unknown = res.ok ? await res.json() : null;
  if (!isRecord(body) || typeof body.accessToken !== 'string') {
    endSession();
    throw new SessionExpiredError();
  }
  tokenStore.setAccessToken(body.accessToken);
  return body.accessToken;
};

let refreshPromise: Promise<string> | null = null;

/**
 * Single-flight refresh: while one refresh is running, every caller gets the
 * same promise, so N requests failing together cause exactly one refresh call.
 */
export const refreshAccessToken = (): Promise<string> => {
  if (!refreshPromise) {
    refreshPromise = requestNewAccessToken().finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
};

/**
 * fetch + bearer token + transparent recovery from an expired access token:
 * on 401 it refreshes (shared) and retries the request once.
 * `init.signal` aborts this request (and its retry) but never the shared refresh,
 * because other requests may be waiting on that refresh.
 */
export const apiFetch = async <T>(path: string, isValid: TypeGuard<T>, init: RequestInit = {}): Promise<T> => {
  const send = (token: string | null) => fetch(toUrl(path), {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });

  let token = tokenStore.getAccessToken();
  // After a reload only the refresh token survives: get an access token first.
  if (!token && tokenStore.getRefreshToken()) token = await refreshAccessToken();

  let res = await send(token);
  if (res.status === 401) {
    const current = tokenStore.getAccessToken();
    // If another request already refreshed while this one was in flight, reuse its token.
    const fresh = current && current !== token ? current : await refreshAccessToken();
    res = await send(fresh);
    if (res.status === 401) {
      endSession();
      throw new SessionExpiredError();
    }
  }

  if (!res.ok) throw new ApiError(res.status, await readMessage(res));
  const body: unknown = await res.json();
  if (!isValid(body)) throw new ApiError(res.status, 'Unexpected response from server');
  return body;
};

export { ApiError, SessionExpiredError };

/** For tests: forget any in-flight refresh between cases. */
export const resetApiClient = () => {
  refreshPromise = null;
  authDiagnostics.refreshCalls = 0;
};
