import { render, screen } from 'test/utils';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { routes } from 'app/routes';
import { AuthProvider } from 'pages/auth/AuthProvider';
import { preloadPages } from 'test/preloadPages';

beforeAll(() => preloadPages());

describe('app shell', () => {
  it('renders the home page inside the layout', () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/'] });
    render(<AuthProvider><RouterProvider router={router} /></AuthProvider>);
    expect(screen.getByRole('heading', { name: /frontend interview prep/i })).toBeInTheDocument();
  });
});

describe('route errors', () => {
  it('shows a not-found page inside the layout for unknown URLs', async () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/does-not-exist'] });
    render(<AuthProvider><RouterProvider router={router} /></AuthProvider>);
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
  });
});
