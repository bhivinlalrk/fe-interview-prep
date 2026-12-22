import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { routes } from 'app/routes';
import UiProvider from 'app/UiProvider';
import PageFallback from 'app/PageFallback';
import { AuthProvider } from 'pages/auth/AuthProvider';

const router = createBrowserRouter(routes);

const App = () => (
  <UiProvider>
    <AuthProvider>
      <RouterProvider router={router} fallbackElement={<PageFallback />} />
    </AuthProvider>
  </UiProvider>
);

export default App;
