# Snapmap Application Testing Strategy & Plan

## Overview

This document outlines a comprehensive testing strategy for the Snapmap application, covering unit testing, integration testing, and end-to-end (E2E) testing using modern testing frameworks.

## Current Architecture Analysis

### Tech Stack

- **Frontend**: Next.js 15.4.2, React 19.1.1, TypeScript 5.9.2
- **Backend**: Supabase (PostgreSQL + PostGIS)
- **UI Components**: HeroUI (NextUI fork)
- **Maps**: Google Maps API
- **Build System**: Turbo (monorepo)
- **Styling**: Tailwind CSS 4.1.12

### Current State

- ❌ No existing testing framework configured
- ❌ No test files present
- ✅ TypeScript configured for type safety
- ✅ ESLint configured for code quality
- ✅ Well-structured codebase with clear separation of concerns

## Testing Strategy

### 1. Unit Testing

#### Recommended Framework: **Vitest + Testing Library**

**Why Vitest?**

- Native TypeScript support
- Faster than Jest
- Vite-compatible (aligns with modern tooling)
- Better ESM support
- Compatible with Next.js

#### Files to Unit Test

##### **API Layer (`/lib/api/`)**

- **`auth.ts`** (`/lib/api/auth.ts:13-155`)
  - `signUp()` - Test user registration logic
  - `signIn()` - Test authentication logic
  - `signOut()` - Test logout functionality
  - `getCurrentUser()` - Test user session retrieval
  - `updateUserProfile()` - Test profile updates
  - `isAuthenticated()` - Test authentication check

- **`posts.ts`** (`/lib/api/posts.ts:4-234`)
  - `getAllPosts()` - Test post retrieval with joins
  - `getPostsByUserId()` - Test user-specific posts
  - `getPostById()` - Test single post retrieval
  - `getPostsByPoiId()` - Test POI-related posts
  - `createPost()` - Test post creation with photos
  - `uploadPostPhoto()` - Test photo upload logic

- **`photos.ts`** (`/lib/api/photos.ts:4-25`)
  - `uploadProfilePhoto()` - Test profile photo upload

- **`categories.ts`** (`/lib/api/categories.ts:6-17`)
  - `getAllCategories()` - Test category retrieval

##### **Utility Functions (`/lib/`)**

- **`googleMaps.ts`** (`/lib/googleMaps.ts:10-42`)
  - `loadGoogleMaps()` - Test Google Maps initialization
  - `mapOptionsCenterZoom()` - Test map configuration utility

##### **React Hooks (`/hooks/`)**

- **`useAuth.tsx`** (`/hooks/useAuth.tsx:24-94`)
  - AuthProvider context logic
  - Authentication state management
  - Sign in/out handlers

- **`useGoogleMap.ts`** - Test Google Maps integration hook
- **`useUserLocation.ts`** - Test geolocation functionality
- **`usePOIMarkers.ts`** - Test POI marker management

#### Unit Test Structure

```typescript
// Example: auth.test.ts
describe('Authentication API', () => {
  describe('signUp', () => {
    it('should create user successfully with valid data', async () => {
      // Test successful registration
    });

    it('should handle duplicate email error', async () => {
      // Test error handling
    });

    it('should upload profile photo during registration', async () => {
      // Test photo upload integration
    });
  });
});
```

### 2. Integration Testing

#### Recommended Approach: **API Integration Tests + Database Testing**

#### Components to Integration Test

##### **Supabase Integration**

- Database connection and queries
- File upload to Supabase Storage
- Real-time subscriptions (if used)
- Row Level Security (RLS) policies

##### **Google Maps Integration**

- Maps SDK loading and initialization
- Places API integration
- Geolocation services
- Marker management

##### **API Workflows**

- **User Registration Flow**
  - Supabase Auth → User table creation → Profile photo upload
- **Post Creation Flow**
  - Post creation → Photo uploads → Database relations
- **Authentication Flow**
  - Login → Session management → Profile retrieval

#### Integration Test Structure

```typescript
// Example: supabase-integration.test.ts
describe('Supabase Integration', () => {
  beforeAll(async () => {
    // Set up test database
    await setupTestDatabase();
  });

  describe('User Management', () => {
    it('should create user and profile in single transaction', async () => {
      // Test complete user creation flow
    });
  });

  describe('File Storage', () => {
    it('should upload and retrieve photos correctly', async () => {
      // Test file upload/download
    });
  });
});
```

### 3. End-to-End Testing

#### Recommended Framework: **Cypress**

**Why Cypress?**

- Excellent developer experience
- Built-in screenshot/video recording
- Time-travel debugging
- Good TypeScript support
- Works well with Next.js

#### E2E Test Scenarios

##### **Core User Journeys**

1. **User Registration & Authentication**
   - Sign up with email/password
   - Upload profile photo
   - Sign in/out functionality
   - Session persistence

2. **POI Management**
   - Create POI at map location
   - View POI details in popup
   - Browse POI categories
   - Search/filter POIs

3. **Post Management**
   - Create post with photos
   - View posts in sidebar
   - Upload multiple photos
   - Associate posts with POIs

4. **Map Interactions**
   - Load map with user location
   - Navigate and zoom map
   - Click to create POI
   - View POI markers
   - Interactive popups

#### E2E Test Structure

```typescript
// cypress/e2e/user-journey.cy.ts
describe('User Journey', () => {
  it('should complete full user onboarding and first post', () => {
    cy.visit('/');

    // Registration
    cy.get('[data-testid=signup-button]').click();
    cy.get('[data-testid=email-input]').type('test@example.com');
    // ... complete registration flow

    // Create first POI
    cy.get('[data-testid=map-container]').click(300, 200);
    cy.get('[data-testid=create-poi-modal]').should('be.visible');
    // ... complete POI creation

    // Create first post
    cy.get('[data-testid=create-post-button]').click();
    // ... complete post creation
  });
});
```

## Implementation Plan

### Phase 1: Setup Testing Infrastructure (Week 1)

1. **Install Testing Dependencies**

   ```json
   {
     "devDependencies": {
       "vitest": "^1.0.0",
       "@testing-library/react": "^14.0.0",
       "@testing-library/jest-dom": "^6.0.0",
       "@testing-library/user-event": "^14.0.0",
       "cypress": "^13.0.0",
       "msw": "^2.0.0"
     }
   }
   ```

2. **Configure Test Runners**
   - Create `vitest.config.ts`
   - Create `cypress.config.ts`
   - Set up test scripts in `package.json`

3. **Set up Test Environment**
   - Configure test database (Supabase local development)
   - Set up MSW for API mocking
   - Create test utilities and helpers

### Phase 2: Unit Testing (Week 2-3)

1. **API Layer Tests** - Priority: High
   - Authentication functions
   - CRUD operations for posts/POIs
   - File upload utilities

2. **Utility Functions** - Priority: Medium
   - Google Maps utilities
   - Helper functions

3. **React Hooks** - Priority: High
   - Authentication context
   - Custom hooks for data fetching

### Phase 3: Integration Testing (Week 4)

1. **Database Integration** - Priority: High
   - Supabase queries and mutations
   - File storage operations

2. **External API Integration** - Priority: Medium
   - Google Maps API calls
   - Geolocation services

### Phase 4: E2E Testing (Week 5-6)

1. **Core User Flows** - Priority: High
   - Authentication flows
   - POI creation and management
   - Post creation with photos

2. **Map Interactions** - Priority: Medium
   - Map navigation and interactions
   - Marker management

### Phase 5: CI/CD Integration (Week 7)

1. **GitHub Actions Setup**
   - Run unit tests on PR
   - Run integration tests on merge
   - Run E2E tests on deployment

2. **Test Coverage**
   - Set up coverage reporting
   - Aim for >80% coverage on critical paths

## Testing Best Practices

### Unit Tests

- Test pure functions in isolation
- Mock external dependencies (Supabase, Google Maps)
- Use factory functions for test data
- Test error conditions and edge cases

### Integration Tests

- Use real database connections (test environment)
- Test complete workflows end-to-end
- Clean up test data between tests
- Use realistic test data

### E2E Tests

- Focus on critical user journeys
- Use data-testid attributes for stable selectors
- Test on multiple viewport sizes
- Include accessibility testing

## Test Data Management

### Mock Data Strategy

- Create factories for generating test data
- Use realistic data that matches production schemas
- Separate test data by test type (unit vs integration)

### Database Testing

- Use Supabase local development for integration tests
- Implement database seeding and cleanup
- Use transactions for test isolation

## Monitoring & Reporting

### Coverage Goals

- **Unit Tests**: >90% for API layer, >80% for utilities
- **Integration Tests**: >70% for critical workflows
- **E2E Tests**: 100% coverage of critical user journeys

### CI/CD Integration

- Fail builds on test failures
- Generate and publish coverage reports
- Run different test suites based on change types

## Tools & Libraries Summary

| Category      | Tool              | Purpose              |
| ------------- | ----------------- | -------------------- |
| Unit Testing  | Vitest            | Test runner          |
| React Testing | Testing Library   | Component testing    |
| API Mocking   | MSW               | HTTP request mocking |
| E2E Testing   | Cypress           | Browser automation   |
| Coverage      | c8                | Code coverage        |
| Assertions    | Vitest (built-in) | Test assertions      |

## Getting Started Commands

Once implemented, these commands will be available:

```bash
# Run all tests
npm run test

# Run unit tests
npm run test:unit

# Run integration tests
npm run test:integration

# Run E2E tests
npm run test:e2e

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

---

This comprehensive testing plan ensures the Snapmap application maintains high quality and reliability as it grows. The strategy balances thorough coverage with practical implementation timelines.
