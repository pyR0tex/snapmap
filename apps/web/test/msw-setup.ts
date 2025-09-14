import { setupServer } from 'msw/node';
import { handlers } from './msw-handlers';

// Setup MSW server for Node.js environment (Vitest)
export const server = setupServer(...handlers);

// Start server before all tests
export const setupMSW = () => {
  // Start the server before all tests
  server.listen({ onUnhandledRequest: 'error' });
};

// Clean up after each test
export const resetMSW = () => {
  server.resetHandlers();
};

// Close server after all tests
export const teardownMSW = () => {
  server.close();
};