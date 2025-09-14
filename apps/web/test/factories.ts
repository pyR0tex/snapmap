// Test data factories for generating mock data
import { vi } from 'vitest';
import type { 
  UserWithProfile,
  PostWithPhotos,
  POIFormData,
  CreatePostData
} from '../types';
import type { Tables } from '../types/database.types';
import type { POI } from '../hooks/usePOIs';

// Category type from database
export type Category = Tables<'categories'>;

// User factory
export const createMockUser = (overrides?: Partial<UserWithProfile>): UserWithProfile => ({
  id: 'test-user-id',
  email: 'test@example.com',
  created_at: '2024-01-01T00:00:00Z',
  app_metadata: {},
  user_metadata: {},
  aud: 'authenticated',
  profile: {
    id: 'test-user-id',
    name: 'Test User',
    email: 'test@example.com',
    profile_description: 'Test user description',
    profile_picture: null,
    password: null,
    created_at: '2024-01-01T00:00:00Z',
  },
  ...overrides,
});

// Post factory
export const createMockPost = (overrides?: Partial<PostWithPhotos>): PostWithPhotos => ({
  id: 1,
  description: 'Test post description',
  poi_id: 1,
  user_id: 'test-user-id',
  created_at: '2024-01-01T00:00:00Z',
  photos: [
    {
      id: 1,
      url: 'https://example.com/photo.jpg',
      post_id: 1,
      upload_by: 'test-user-id',
      index: 0,
      created_at: '2024-01-01T00:00:00Z',
    }
  ],
  point_of_interests: {
    id: 1,
    title: 'Test POI',
  },
  users: {
    id: 'test-user-id',
    name: 'Test User',
    profile_picture: null,
  },
  ...overrides,
});

// Category factory
export const createMockCategory = (overrides?: Partial<Category>): Category => ({
  id: 1,
  name: 'Restaurant',
  created_at: '2024-01-01T00:00:00Z',
  ...overrides,
});

// POI factory
export const createMockPOI = (overrides?: Partial<POI>): POI => ({
  id: 1,
  title: 'Test POI',
  description: 'Test POI description',
  coordinates: 'POINT(-71.0589 42.3601)',
  category_id: 1,
  created_at: '2024-01-01T00:00:00Z',
  lat: 42.3601,
  lng: -71.0589,
  ...overrides,
});

// POI form data factory
export const createMockPOIFormData = (overrides?: Partial<POIFormData>): POIFormData => ({
  title: 'Test POI',
  description: 'Test POI description',
  latitude: '42.3601',
  longitude: '-71.0589',
  category_id: '1',
  ...overrides,
});

// Post form data factory
export const createMockPostData = (overrides?: Partial<CreatePostData>): CreatePostData => ({
  description: 'Test post description',
  poi_id: 1,
  photos: [new File(['test'], 'test.jpg', { type: 'image/jpeg' })],
  ...overrides,
});

// Mock file factory
export const createMockFile = (
  name = 'test.jpg',
  type = 'image/jpeg',
  content = 'test file content'
): File => {
  return new File([content], name, { type });
};

// Google Maps mock objects
export const createMockLatLng = (lat = 42.3601, lng = -71.0589) => ({
  lat: () => lat,
  lng: () => lng,
  equals: vi.fn(),
  toString: vi.fn(() => `(${lat}, ${lng})`),
  toUrlValue: vi.fn(() => `${lat},${lng}`),
});

export const createMockMapClickEvent = (lat = 42.3601, lng = -71.0589) => ({
  latLng: createMockLatLng(lat, lng),
  domEvent: new MouseEvent('click'),
  pixel: { x: 100, y: 100 },
});

// Supabase response factories
export const createSupabaseSuccessResponse = <T>(data: T) => ({
  data,
  error: null,
  count: null,
  status: 200,
  statusText: 'OK',
});

export const createSupabaseErrorResponse = (message = 'Database error') => ({
  data: null,
  error: {
    message,
    details: '',
    hint: '',
    code: '23505',
  },
  count: null,
  status: 400,
  statusText: 'Bad Request',
});