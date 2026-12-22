import { setupWorker } from 'msw/browser';
import { authHandlers } from 'mocks/auth/handlers';

export const worker = setupWorker(...authHandlers);
