import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from 'app/App';
import 'app/global.css';

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root not found');

/** The mock backend (Q5) runs in a service worker; start it before the first request. */
const startMockBackend = async () => {
  const { worker } = await import('mocks/browser');
  await worker.start({ onUnhandledRequest: 'bypass', quiet: true });
};

startMockBackend().finally(() => {
  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
});
