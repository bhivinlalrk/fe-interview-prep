import { act, render, screen } from 'test/utils';
import { mockAuthStats } from 'mocks/auth/handlers';
import { issueToken } from 'mocks/auth/tokens';
import { server } from 'mocks/server';
import { resetApiClient } from 'pages/auth/apiClient';
import { AuthProvider, useAuth } from 'pages/auth/AuthProvider';
import { REFRESH_TOKEN_KEY } from 'pages/auth/constants';
import { tokenStore } from 'pages/auth/tokenStore';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  tokenStore.clear();
  resetApiClient();
  mockAuthStats.refreshCalls = 0;
});
afterAll(() => server.close());

const Status = () => {
  const { status, user } = useAuth();
  return <p>{user ? `${status}:${user.username}` : status}</p>;
};

const renderProvider = () => render(<AuthProvider><Status /></AuthProvider>);

/** What another tab does to localStorage, and the event this tab then receives. */
const otherTab = (key: string | null, newValue: string | null) => {
  const oldValue = key ? localStorage.getItem(key) : null;
  act(() => {
    if (key === null) localStorage.clear();
    else if (newValue === null) localStorage.removeItem(key);
    else localStorage.setItem(key, newValue);
    window.dispatchEvent(new StorageEvent('storage', { key, oldValue, newValue }));
  });
};

const storeSession = (id: number, role: 'admin' | 'user') => {
  localStorage.setItem(REFRESH_TOKEN_KEY, issueToken(id, role, 'refresh'));
};

describe('AuthProvider across tabs', () => {
  it('logs out when another tab clears all of localStorage', async () => {
    storeSession(2, 'user');
    renderProvider();
    expect(await screen.findByText('authenticated:user')).toBeInTheDocument();

    otherTab(null, null);

    expect(screen.getByText('anonymous')).toBeInTheDocument();
    expect(tokenStore.getAccessToken()).toBeNull();
  });

  it('logs out when another tab logs out', async () => {
    storeSession(2, 'user');
    renderProvider();
    expect(await screen.findByText('authenticated:user')).toBeInTheDocument();

    otherTab(REFRESH_TOKEN_KEY, null);

    expect(screen.getByText('anonymous')).toBeInTheDocument();
  });

  it('picks up a login made in another tab', async () => {
    renderProvider();
    expect(screen.getByText('anonymous')).toBeInTheDocument();

    otherTab(REFRESH_TOKEN_KEY, issueToken(1, 'admin', 'refresh'));

    expect(await screen.findByText('authenticated:admin')).toBeInTheDocument();
  });

  it('switches user, and drops the old access token, when another tab logs in as someone else', async () => {
    storeSession(2, 'user');
    renderProvider();
    expect(await screen.findByText('authenticated:user')).toBeInTheDocument();
    const userToken = tokenStore.getAccessToken();

    otherTab(REFRESH_TOKEN_KEY, issueToken(1, 'admin', 'refresh'));

    expect(await screen.findByText('authenticated:admin')).toBeInTheDocument();
    expect(tokenStore.getAccessToken()).not.toBe(userToken);
  });

  it('ignores changes to other keys', async () => {
    storeSession(2, 'user');
    renderProvider();
    expect(await screen.findByText('authenticated:user')).toBeInTheDocument();

    otherTab('q1.todos', '[]');

    expect(screen.getByText('authenticated:user')).toBeInTheDocument();
    expect(mockAuthStats.refreshCalls).toBe(1);
  });
});
