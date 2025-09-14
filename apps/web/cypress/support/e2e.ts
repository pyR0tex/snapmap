// Cypress E2E support file

import './commands';

// Hide fetch/XHR requests from command log
Cypress.on('window:before:load', (win) => {
  // Stub console.log to reduce noise in tests
  cy.stub(win.console, 'log').as('consoleLog');
});

// Handle uncaught exceptions
Cypress.on('uncaught:exception', (err, runnable) => {
  // Prevent Cypress from failing the test on uncaught exceptions
  // that might come from third-party libraries
  if (err.message.includes('ResizeObserver loop limit exceeded')) {
    return false;
  }
  
  if (err.message.includes('Non-Error promise rejection captured')) {
    return false;
  }
  
  // Let other exceptions fail the test
  return true;
});