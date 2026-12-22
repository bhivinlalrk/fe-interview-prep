export interface NavItem {
  to: string;
  label: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/todo', label: 'Q1 Todo' },
  { to: '/search', label: 'Q2 Search' },
  { to: '/wizard', label: 'Q3 Wizard' }
];
