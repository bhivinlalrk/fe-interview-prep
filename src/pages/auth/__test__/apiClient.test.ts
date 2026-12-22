import { mockAuthStats } from 'mocks/auth/handlers';
import { issueToken } from 'mocks/auth/tokens';
import { server } from 'mocks/server';
import { resetApiClient, SessionExpiredError } from 'pages/auth/apiClient';
import { REFRESH_TOKEN_KEY } from 'pages/auth/constants';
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
