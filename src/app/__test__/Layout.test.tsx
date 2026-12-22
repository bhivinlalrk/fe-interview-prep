import { render, screen } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { routes } from 'app/routes';
import { AuthProvider } from 'pages/auth/AuthProvider';

describe('app shell', () => {
  it('renders the home page inside the layout', () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/'] });
    render(<AuthProvider><RouterProvider router={router} /></AuthProvider>);
    expect(screen.getByRole('heading', { name: /frontend interview prep/i })).toBeInTheDocument();
  });
});
