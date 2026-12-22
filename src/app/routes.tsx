import type { ComponentType } from 'react';
import type { RouteObject } from 'react-router-dom';
import Layout from 'app/Layout';
import Home from 'app/Home';
import RouteError, { NotFound } from 'app/RouteError';
import RequireAuth from 'pages/auth/components/RequireAuth';
import RequireRole from 'pages/auth/components/RequireRole';

/**
 * Each page is its own chunk, downloaded the first time its route is visited.
 * The shell, home page and auth guards stay in the main bundle: they are small
 * and needed on every visit.
 */
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({
  Component: (await load()).default
});

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      {
        errorElement: <RouteError />, // keeps the header visible when a page fails
        children: [
          { index: true, element: <Home /> },
          { path: 'todo', lazy: page(() => import('pages/todo/components/TodoPage')) },
          { path: 'search', lazy: page(() => import('pages/search/components/SearchPage')) },
          { path: 'wizard', lazy: page(() => import('pages/wizard/components/WizardPage')) },
          { path: 'table', lazy: page(() => import('pages/table/components/UsersTablePage')) },
          { path: 'login', lazy: page(() => import('pages/auth/components/LoginPage')) },
          {
            element: <RequireAuth />,
            children: [
              { path: 'account', lazy: page(() => import('pages/auth/components/AccountPage')) },
              {
                element: <RequireRole requiredRole="admin" />,
                children: [{ path: 'admin', lazy: page(() => import('pages/auth/components/AdminPage')) }]
              }
            ]
          },
          { path: '*', element: <NotFound /> }
        ]
      }
    ]
  }
];
