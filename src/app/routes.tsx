import type { RouteObject } from 'react-router-dom';
import Layout from 'app/Layout';
import Home from 'app/Home';
import TodoPage from 'pages/todo/components/TodoPage';
import SearchPage from 'pages/search/components/SearchPage';
import WizardPage from 'pages/wizard/components/WizardPage';
import UsersTablePage from 'pages/table/components/UsersTablePage';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'todo', element: <TodoPage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'wizard', element: <WizardPage /> },
      { path: 'table', element: <UsersTablePage /> }
    ]
  }
];
