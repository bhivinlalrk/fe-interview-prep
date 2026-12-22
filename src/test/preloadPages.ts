/**
 * Routes lazy-load their pages. In tests the first load also compiles the module,
 * which can outlast findBy's 1 s timeout under a parallel run. Loading them once
 * up front makes route tests deterministic.
 */
export const preloadPages = () => Promise.all([
  import('pages/todo/components/TodoPage'),
  import('pages/search/components/SearchPage'),
  import('pages/wizard/components/WizardPage'),
  import('pages/table/components/UsersTablePage'),
  import('pages/auth/components/LoginPage'),
  import('pages/auth/components/AccountPage'),
  import('pages/auth/components/AdminPage')
]);
