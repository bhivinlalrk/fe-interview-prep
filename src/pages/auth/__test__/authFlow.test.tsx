import { render, screen } from 'test/utils';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { routes } from 'app/routes';
import { mockAuthStats } from 'mocks/auth/handlers';
import { issueToken } from 'mocks/auth/tokens';
import { server } from 'mocks/server';
import { resetApiClient } from 'pages/auth/apiClient';
import { AuthProvider } from 'pages/auth/AuthProvider';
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
    await user.type(screen.getByLabelText('Username'), 'admin');
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid username or password');
  });

  it('validates the fields before calling the server', async () => {
    const user = userEvent.setup();
    renderApp('/login');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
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
    renderApp('/account');

    // First paint: a splash, never the login form.
    expect(screen.getByText('Restoring your session…')).toBeInTheDocument();
    expect(screen.queryByLabelText('Username')).not.toBeInTheDocument();

    expect(await screen.findByRole('heading', { name: 'Hello, Uma User' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Username')).not.toBeInTheDocument();
    expect(await screen.findByText('Wireless mouse')).toBeInTheDocument();
    expect(mockAuthStats.refreshCalls).toBe(1);
  });

  it('logs out and returns to login when the refresh token has expired', async () => {
    localStorage.setItem(REFRESH_TOKEN_KEY, issueToken(2, 'user', 'refresh', -1000));
    const router = renderApp('/account');

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/login');
    expect(localStorage.getItem(REFRESH_TOKEN_KEY)).toBeNull();
  });
});
