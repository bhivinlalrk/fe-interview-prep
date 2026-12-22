import type { RouteObject } from 'react-router-dom';
import Layout from 'app/Layout';
import Home from 'app/Home';
import TodoPage from 'pages/todo/components/TodoPage';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'todo', element: <TodoPage /> }
    ]
  }
];
