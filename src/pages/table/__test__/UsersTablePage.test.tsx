import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import UsersTablePage from 'pages/table/components/UsersTablePage';
import { EXPAND_FACTOR, expandUsers } from 'pages/table/api';
import type { UserRow } from 'pages/table/types';

const ROLES = ['admin', 'moderator', 'user'] as const;

const apiUsers = Array.from({ length: 40 }, (_, i) => ({
  id: i + 1,
  firstName: `First${String(i + 1).padStart(2, '0')}`,
  lastName: `Last${i + 1}`,
  email: `user${i + 1}@x.com`,
  age: 20 + i,
  gender: i % 2 ? 'male' : 'female',
  role: ROLES[i % 3],
  company: { department: i % 2 ? 'Sales' : 'Engineering' },
  address: { city: 'Kochi' }
}));

const renderAt = (url: string) => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ users: apiUsers }))));
  const router = createMemoryRouter([{ path: '/table', element: <UsersTablePage /> }], { initialEntries: [url] });
  render(<RouterProvider router={router} />);
  return router;
};

const bodyRows = () => within(screen.getAllByRole('rowgroup')[1] as HTMLElement).getAllByRole('row');

describe('UsersTablePage', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it('restores the exact view from a shared link', async () => {
    renderAt('/table?sort=age&dir=desc&f.role=admin&page=2&size=10');

    await screen.findByRole('table');
    const rows = bodyRows();
    // 120 rows, 42 admins (14 per copy), sorted by age descending; page 2 shows the 11th–20th oldest admins.
    expect(rows).toHaveLength(10);
    expect(screen.getByText('Showing 11–20 of 42')).toBeInTheDocument();
    expect(screen.getByText('Page 2 of 5')).toBeInTheDocument();
    expect(screen.getByLabelText('Role')).toHaveValue('admin');
    expect(screen.getByRole('columnheader', { name: /age/i })).toHaveAttribute('aria-sort', 'descending');
  });

  it('goes back to page 1 when a filter changes, and supports back/forward', async () => {
    const user = userEvent.setup();
    const router = renderAt('/table?page=3');
    await screen.findByRole('table');
    expect(screen.getByText('Page 3 of 12')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Department'), 'Sales');
    expect(screen.getByText('Page 1 of 6')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?f.department=Sales');

    await user.click(screen.getByRole('button', { name: /^name/i }));
    expect(router.state.location.search).toBe('?sort=name&dir=asc&f.department=Sales');

    await router.navigate(-1);
    expect(await screen.findByText('Page 1 of 6')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /^name/i })).toHaveAttribute('aria-sort', 'none');
    await router.navigate(-1);
    expect(await screen.findByText('Page 3 of 12')).toBeInTheDocument();
  });
});

describe('expandUsers', () => {
  it('creates unique ids for every copy', () => {
    const base: UserRow[] = apiUsers.slice(0, 5).map((u) => ({
      id: u.id,
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      age: u.age,
      gender: u.gender,
      role: u.role ?? 'user',
      department: u.company.department,
      city: u.address.city
    }));
    const expanded = expandUsers(base, EXPAND_FACTOR);
    expect(expanded).toHaveLength(15);
    expect(new Set(expanded.map((u) => u.id)).size).toBe(15);
  });
});
