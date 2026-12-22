import type { RouteObject } from 'react-router-dom';
import Layout from 'app/Layout';
import Home from 'app/Home';
import TodoPage from 'pages/todo/components/TodoPage';
import SearchPage from 'pages/search/components/SearchPage';
import WizardPage from 'pages/wizard/components/WizardPage';
import UsersTablePage from 'pages/table/components/UsersTablePage';
import LoginPage from 'pages/auth/components/LoginPage';
import RequireAuth from 'pages/auth/components/RequireAuth';
import RequireRole from 'pages/auth/components/RequireRole';
import AccountPage from 'pages/auth/components/AccountPage';
import AdminPage from 'pages/auth/components/AdminPage';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'todo', element: <TodoPage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'wizard', element: <WizardPage /> },
      { path: 'table', element: <UsersTablePage /> },
      { path: 'login', element: <LoginPage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: 'account', element: <AccountPage /> },
          {
            element: <RequireRole requiredRole="admin" />,
            children: [{ path: 'admin', element: <AdminPage /> }]
          }
        ]
      }
    ]
  }
];
