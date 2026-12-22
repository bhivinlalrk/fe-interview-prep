import { render, screen } from 'test/utils';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { routes } from 'app/routes';
import { http } from 'msw';
import { mockAuthStats } from 'mocks/auth/handlers';
import { issueToken } from 'mocks/auth/tokens';
import { server } from 'mocks/server';
import { resetApiClient } from 'pages/auth/apiClient';
import { AuthProvider } from 'pages/auth/AuthProvider';
import { REFRESH_TOKEN_KEY } from 'pages/auth/constants';
import { tokenStore } from 'pages/auth/tokenStore';
import { preloadPages } from 'test/preloadPages';

beforeAll(async () => {
  server.listen({ onUnhandledRequest: 'error' });
  await preloadPages();
});
afterEach(() => {
  server.resetHandlers();
  tokenStore.clear();
  resetApiClient();
  mockAuthStats.refreshCalls = 0;
});
afterAll(() => server.close());

const renderApp = (path: string) => {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<AuthProvider><RouterProvider router={router} /></AuthProvider>);
  return router;
};

describe('auth flow', () => {
  it('sends a logged-out user to login, then back to the page they wanted', async () => {
    const user = userEvent.setup();
    const router = renderApp('/admin');

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/login');

    await user.type(screen.getByLabelText('Username'), 'admin');
    await user.type(screen.getByLabelText('Password'), 'admin123');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('heading', { name: 'Admin dashboard' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/admin');
    expect(await screen.findByText('$227')).toBeInTheDocument();
  });

  it('shows an error for wrong credentials', async () => {
    const user = userEvent.setup();
    renderApp('/login');
    await user.type(await screen.findByLabelText('Username'), 'admin');
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid username or password');
  });

  it('validates the fields before calling the server', async () => {
    const user = userEvent.setup();
    renderApp('/login');
    await user.click(await screen.findByRole('button', { name: 'Log in' }));
    expect(await screen.findByText('Username is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(screen.getByLabelText('Username')).toHaveFocus();

    await user.type(screen.getByLabelText('Username'), 'admin');
    await user.type(screen.getByLabelText('Password'), '123');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByText('Password must be at least 6 characters')).toBeInTheDocument();
  });

  it('hides the admin page from non-admins', async () => {
    localStorage.setItem(REFRESH_TOKEN_KEY, issueToken(2, 'user', 'refresh'));
    renderApp('/admin');
    expect(await screen.findByRole('heading', { name: 'Not authorised' })).toBeInTheDocument();
  });

  it('restores the session after a reload without flashing the login page', async () => {
    localStorage.setItem(REFRESH_TOKEN_KEY, issueToken(2, 'user', 'refresh'));
    const router = renderApp('/account');
    // Record every location the router visits: /login must never be one of them.
    const visited: string[] = [];
    const unsubscribe = router.subscribe((state) => visited.push(state.location.pathname));

    expect(screen.queryByLabelText('Username')).not.toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Hello, Uma User' })).toBeInTheDocument();
    expect(await screen.findByText('Wireless mouse')).toBeInTheDocument();

    expect(visited).not.toContain('/login');
    expect(router.state.location.pathname).toBe('/account');
    expect(mockAuthStats.refreshCalls).toBe(1);
    unsubscribe();
  });

  it('shows the restore splash, not the login form, while the session is restoring', async () => {
    localStorage.setItem(REFRESH_TOKEN_KEY, issueToken(2, 'user', 'refresh'));
    // Hold the refresh so the restoring state lasts until the test checks it.
    let release: () => void = () => {};
    server.use(http.post('*/api/auth/refresh', async () => {
      await new Promise<void>((resolve) => { release = resolve; });
      // Returning nothing falls through to the regular mock refresh handler.
    }, { once: true }));
    renderApp('/account');

    expect(await screen.findByText('Restoring your session…')).toBeInTheDocument();
    expect(screen.queryByLabelText('Username')).not.toBeInTheDocument();
    release();
    expect(await screen.findByRole('heading', { name: 'Hello, Uma User' })).toBeInTheDocument();
  });

  it('logs out and returns to login when the refresh token has expired', async () => {
    localStorage.setItem(REFRESH_TOKEN_KEY, issueToken(2, 'user', 'refresh', -1000));
    const router = renderApp('/account');

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/login');
    expect(localStorage.getItem(REFRESH_TOKEN_KEY)).toBeNull();
  });
});
