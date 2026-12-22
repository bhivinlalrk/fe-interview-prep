import { setupServer } from 'msw/node';
import { authHandlers } from 'mocks/auth/handlers';

export const server = setupServer(...authHandlers);
