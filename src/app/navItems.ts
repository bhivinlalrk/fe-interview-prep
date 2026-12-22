export interface NavItem {
  to: string;
  label: string;
  description: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/todo', label: 'Q1 Todo', description: 'Todos and filter that survive a refresh' },
  { to: '/search', label: 'Q2 Search', description: 'Debounced live search that ignores stale responses' },
  { to: '/wizard', label: 'Q3 Wizard', description: 'Three-step registration with validation and review' },
  { to: '/table', label: 'Q4 Table', description: 'Reusable table with the view stored in the URL' },
  { to: '/account', label: 'Q5 Account', description: 'Login with silent token refresh' },
  { to: '/admin', label: 'Q5 Admin', description: 'Admin-only page' }
];
