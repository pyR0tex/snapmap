import { vi } from 'vitest';

// Mock Supabase client
export const mockSupabaseClient = {
  auth: {
    signUp: vi.fn(),
    signInWithPassword: vi.fn(),
    signOut: vi.fn(),
    getUser: vi.fn(),
  },
  from: vi.fn(() => ({
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    in: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    single: vi.fn(),
    then: vi.fn(),
  })),
  storage: {
    from: vi.fn(() => ({
      upload: vi.fn(),
      getPublicUrl: vi.fn(),
    })),
  },
};

// Mock Google Maps
export const mockGoogleMaps = {
  Map: vi.fn().mockImplementation(() => ({
    setCenter: vi.fn(),
    setZoom: vi.fn(),
    addListener: vi.fn(),
    getCenter: vi.fn(),
    getZoom: vi.fn(),
  })),
  LatLng: vi.fn().mockImplementation((lat: number, lng: number) => ({
    lat: () => lat,
    lng: () => lng,
  })),
  places: {
    PlacesService: vi.fn().mockImplementation(() => ({
      nearbySearch: vi.fn(),
      textSearch: vi.fn(),
      getDetails: vi.fn(),
    })),
  },
  geometry: {
    spherical: {
      computeDistanceBetween: vi.fn(() => 1000),
    },
  },
  AdvancedMarkerElement: vi.fn().mockImplementation(() => ({
    setMap: vi.fn(),
    addListener: vi.fn(),
  })),
};

// Mock Next.js modules
export const mockNextRouter = {
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  refresh: vi.fn(),
  prefetch: vi.fn(),
};

// Mock fetch for API calls
export const mockFetch = vi.fn();

// Setup function to initialize all mocks
export const setupMocks = () => {
  // Mock global fetch
  global.fetch = mockFetch;
  
  // Mock window.google
  Object.defineProperty(window, 'google', {
    value: {
      maps: mockGoogleMaps,
    },
    writable: true,
  });
  
  return {
    supabase: mockSupabaseClient,
    google: mockGoogleMaps,
    router: mockNextRouter,
    fetch: mockFetch,
  };
};

// Reset all mocks
export const resetMocks = () => {
  vi.clearAllMocks();
};