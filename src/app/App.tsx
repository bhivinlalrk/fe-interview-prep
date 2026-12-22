import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { routes } from 'app/routes';
import { AuthProvider } from 'pages/auth/AuthProvider';

const router = createBrowserRouter(routes);

const App = () => (
  <AuthProvider>
    <RouterProvider router={router} />
  </AuthProvider>
);

export default App;
