import { http, HttpResponse } from 'msw';
import { mockAuthStats } from 'mocks/auth/handlers';
import { issueToken } from 'mocks/auth/tokens';
import { server } from 'mocks/server';
import {
  ApiError, apiFetch, refreshAccessToken, resetApiClient, SessionExpiredError
} from 'pages/auth/apiClient';
import { API_PATHS, REFRESH_TOKEN_KEY } from 'pages/auth/constants';
import { isUser } from 'pages/auth/guards';
import {
  fetchAdminStats, fetchMe, fetchOrders, login
} from 'pages/auth/authApi';
import { onSessionExpired, tokenStore } from 'pages/auth/tokenStore';

const EXPIRED = -1000;

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  tokenStore.clear();
  resetApiClient();
  mockAuthStats.refreshCalls = 0;
});
afterAll(() => server.close());

describe('apiFetch with token refresh', () => {
  it('makes exactly one refresh call when 3 parallel requests fail with an expired token', async () => {
    await login('admin', 'admin123');
    tokenStore.setAccessToken(issueToken(1, 'admin', 'access', EXPIRED));

    const [me, orders, stats] = await Promise.all([fetchMe(), fetchOrders(), fetchAdminStats()]);

    expect(mockAuthStats.refreshCalls).toBe(1);
    expect(me.username).toBe('admin');
    expect(orders).toHaveLength(1);
    expect(stats.totalUsers).toBe(2);
  });

  it('gets an access token with the refresh token after a reload (memory cleared)', async () => {
    await login('user', 'user123');
    const refreshToken = tokenStore.getRefreshToken() ?? '';
    tokenStore.clear();
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken); // a reload keeps only the stored refresh token

    await Promise.all([fetchMe(), fetchOrders()]);
    expect(mockAuthStats.refreshCalls).toBe(1);
  });

  it('logs out when the refresh fails', async () => {
    tokenStore.setSession({
      accessToken: issueToken(2, 'user', 'access', EXPIRED),
      refreshToken: issueToken(2, 'user', 'refresh', EXPIRED)
    });
    const expired = vi.fn();
    const unsubscribe = onSessionExpired(expired);

    const results = await Promise.allSettled([fetchMe(), fetchOrders(), fetchOrders()]);

    expect(results.every((r) => r.status === 'rejected' && r.reason instanceof SessionExpiredError)).toBe(true);
    expect(mockAuthStats.refreshCalls).toBe(1);
    expect(expired).toHaveBeenCalledTimes(1);
    expect(tokenStore.getRefreshToken()).toBeNull();
    expect(tokenStore.getAccessToken()).toBeNull();
    unsubscribe();
  });

  it('rejects non-admins from admin stats on the server too', async () => {
    await login('user', 'user123');
    await expect(fetchAdminStats()).rejects.toMatchObject({ status: 403 });
  });
});

describe('tokenStore subscription', () => {
  it('notifies subscribers when tokens change', () => {
    const listener = vi.fn();
    const unsubscribe = tokenStore.subscribe(listener);
    tokenStore.setAccessToken('a');
    tokenStore.setSession({ accessToken: 'b', refreshToken: 'r' });
    tokenStore.clear();
    expect(listener).toHaveBeenCalledTimes(3);
    unsubscribe();
    tokenStore.setAccessToken('c');
    expect(listener).toHaveBeenCalledTimes(3);
  });
});

describe('request cancellation', () => {
  it('aborts a request without cancelling the shared refresh other requests wait on', async () => {
    await login('user', 'user123');
    tokenStore.setAccessToken(issueToken(2, 'user', 'access', EXPIRED));
    const controller = new AbortController();

    const cancelled = fetchOrders(controller.signal);
    const other = fetchMe();
    controller.abort();

    await expect(cancelled).rejects.toMatchObject({ name: 'AbortError' });
    await expect(other).resolves.toMatchObject({ username: 'user' });
    expect(mockAuthStats.refreshCalls).toBe(1);
  });
});

describe('refresh failures', () => {
  it('stays logged in when the refresh fails with a server error', async () => {
    await login('user', 'user123');
    tokenStore.setAccessToken(issueToken(2, 'user', 'access', EXPIRED));
    server.use(http.post('*/api/auth/refresh', () => HttpResponse.json({ message: 'Down for maintenance' }, { status: 503 }), { once: true }));
    const expired = vi.fn();
    const unsubscribe = onSessionExpired(expired);

    const error: unknown = await fetchMe().catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).not.toBeInstanceOf(SessionExpiredError);
    expect(error).toMatchObject({ status: 503, message: 'Down for maintenance' });
    expect(expired).not.toHaveBeenCalled();
    expect(tokenStore.getRefreshToken()).not.toBeNull();
    // Once the server is back, the next request recovers on its own.
    await expect(fetchMe()).resolves.toMatchObject({ username: 'user' });
    unsubscribe();
  });
});

describe('session changes during a refresh', () => {
  it('drops the refresh result when the user logs out mid-refresh', async () => {
    await login('user', 'user123');
    tokenStore.setAccessToken(issueToken(2, 'user', 'access', EXPIRED));
    const expired = vi.fn();
    const unsubscribe = onSessionExpired(expired);

    const refresh = refreshAccessToken();
    tokenStore.clear(); // logout while the refresh is in flight

    await expect(refresh).rejects.toBeInstanceOf(SessionExpiredError);
    expect(tokenStore.getAccessToken()).toBeNull();
    expect(expired).not.toHaveBeenCalled(); // the user logged out; nothing expired
    unsubscribe();
  });

  it('keeps a new login when an older refresh finishes after it', async () => {
    await login('user', 'user123');
    tokenStore.setAccessToken(issueToken(2, 'user', 'access', EXPIRED));
    const admin = {
      accessToken: issueToken(1, 'admin', 'access'),
      refreshToken: issueToken(1, 'admin', 'refresh')
    };

    const stale = refreshAccessToken();
    tokenStore.setSession(admin); // someone logs in as admin meanwhile

    await expect(stale).rejects.toBeInstanceOf(SessionExpiredError);
    expect(tokenStore.getAccessToken()).toBe(admin.accessToken);
    expect(tokenStore.getRefreshToken()).toBe(admin.refreshToken);
    await expect(fetchMe()).resolves.toMatchObject({ username: 'admin' });
  });
});

describe('request headers', () => {
  it('keeps headers passed as a Headers object and adds no content type to a GET', async () => {
    await login('user', 'user123');
    let seen: Headers | null = null;
    server.use(http.get('*/api/me', ({ request }) => { seen = request.headers; }, { once: true }));

    await apiFetch(API_PATHS.me, isUser, { headers: new Headers({ 'X-Trace-Id': 'abc' }) });

    const headers = seen as Headers | null;
    expect(headers?.get('x-trace-id')).toBe('abc');
    expect(headers?.get('authorization')).toMatch(/^Bearer /);
    expect(headers?.has('content-type')).toBe(false);
  });
});
