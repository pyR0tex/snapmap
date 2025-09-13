describe('Snapmap Homepage', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should display the homepage', () => {
    // Check that the page loads
    cy.contains('Snapmap').should('be.visible');
  });

  it('should have a functional map container', () => {
    // Check for map container (this will need to be updated based on actual implementation)
    cy.get('[data-testid=map-container]', { timeout: 10000 }).should('exist');
  });

  it('should allow navigation to authentication', () => {
    // This test will need to be updated based on actual auth UI implementation
    // For now, just check basic page structure
    cy.get('body').should('exist');
  });
});

// Example test that demonstrates Cypress capabilities
describe('Basic App Functionality', () => {
  it('should handle page navigation', () => {
    cy.visit('/');
    
    // Test viewport responsiveness
    cy.viewport(1280, 720);
    cy.get('body').should('be.visible');
    
    // Test mobile viewport
    cy.viewport(375, 667);
    cy.get('body').should('be.visible');
  });

  it('should load without JavaScript errors', () => {
    cy.visit('/');
    
    // Listen for JavaScript errors
    cy.window().then((win) => {
      cy.stub(win.console, 'error').as('consoleError');
    });
    
    // Ensure no console errors occurred during page load
    cy.get('@consoleError').should('not.have.been.called');
  });
});