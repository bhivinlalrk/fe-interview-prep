import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { routes } from 'app/routes';
import UiProvider from 'app/UiProvider';
import { AuthProvider } from 'pages/auth/AuthProvider';

const router = createBrowserRouter(routes);

const App = () => (
  <UiProvider>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </UiProvider>
);

export default App;
