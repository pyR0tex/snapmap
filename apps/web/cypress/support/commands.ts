// Custom Cypress commands for Snapmap testing

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Custom command to sign up a user
       */
      signUp(email: string, password: string, name: string, description?: string): Chainable<void>;
      
      /**
       * Custom command to sign in a user
       */
      signIn(email: string, password: string): Chainable<void>;
      
      /**
       * Custom command to sign out
       */
      signOut(): Chainable<void>;
      
      /**
       * Custom command to wait for Google Maps to load
       */
      waitForGoogleMaps(): Chainable<void>;
      
      /**
       * Custom command to interact with map
       */
      clickOnMap(x: number, y: number): Chainable<void>;
      
      /**
       * Custom command to upload a file
       */
      uploadFile(selector: string, filePath: string, mimeType?: string): Chainable<void>;
    }
  }
}

Cypress.Commands.add('signUp', (email: string, password: string, name: string, description = '') => {
  cy.get('[data-testid=signup-button]').click();
  cy.get('[data-testid=signup-email]').type(email);
  cy.get('[data-testid=signup-password]').type(password);
  cy.get('[data-testid=signup-name]').type(name);
  if (description) {
    cy.get('[data-testid=signup-description]').type(description);
  }
  cy.get('[data-testid=signup-submit]').click();
});

Cypress.Commands.add('signIn', (email: string, password: string) => {
  cy.get('[data-testid=signin-button]').click();
  cy.get('[data-testid=signin-email]').type(email);
  cy.get('[data-testid=signin-password]').type(password);
  cy.get('[data-testid=signin-submit]').click();
});

Cypress.Commands.add('signOut', () => {
  cy.get('[data-testid=user-menu]').click();
  cy.get('[data-testid=signout-button]').click();
});

Cypress.Commands.add('waitForGoogleMaps', () => {
  // Wait for Google Maps to initialize
  cy.window().its('google.maps').should('exist');
  cy.get('[data-testid=map-container]').should('be.visible');
});

Cypress.Commands.add('clickOnMap', (x: number, y: number) => {
  cy.get('[data-testid=map-container]').click(x, y);
});

Cypress.Commands.add('uploadFile', (selector: string, filePath: string, mimeType = 'image/jpeg') => {
  cy.get(selector).selectFile({
    contents: Cypress.Buffer.from('fake-image-data'),
    fileName: filePath,
    mimeType,
  });
});