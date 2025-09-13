import '@testing-library/jest-dom';
import { beforeAll, afterEach, afterAll, vi } from 'vitest';
import { setupMSW, resetMSW, teardownMSW } from './msw-setup';

// Mock Next.js environment
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Setup MSW and environment
beforeAll(() => {
  // Setup MSW server
  setupMSW();
  
  // Mock environment variables
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test_anon_key';
  process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY = 'test_google_maps_key';
  process.env.NEXT_PUBLIC_GOOGLE_MAP_ID = 'test_map_id';
});

afterEach(() => {
  // Reset MSW handlers after each test
  resetMSW();
});

afterAll(() => {
  // Close MSW server after all tests
  teardownMSW();
});

// Mock IntersectionObserver
global.IntersectionObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock geolocation
Object.defineProperty(global.navigator, 'geolocation', {
  value: {
    getCurrentPosition: vi.fn().mockImplementation((success) =>
      success({
        coords: {
          latitude: 42.3601,
          longitude: -71.0589,
          accuracy: 100,
        },
      }),
    ),
    watchPosition: vi.fn(),
    clearWatch: vi.fn(),
  },
  writable: true,
});