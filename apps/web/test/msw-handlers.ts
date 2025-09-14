import { http, HttpResponse } from 'msw';
import { createMockUser, createMockPost, createMockCategory } from './factories';

// Mock Supabase API endpoints
export const handlers = [
  // Auth endpoints
  http.post('https://test.supabase.co/auth/v1/signup', () => {
    return HttpResponse.json({
      user: createMockUser(),
      session: {
        access_token: 'mock-access-token',
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: Date.now() / 1000 + 3600,
        refresh_token: 'mock-refresh-token',
      },
    });
  }),

  http.post('https://test.supabase.co/auth/v1/token', () => {
    return HttpResponse.json({
      user: createMockUser(),
      session: {
        access_token: 'mock-access-token',
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: Date.now() / 1000 + 3600,
        refresh_token: 'mock-refresh-token',
      },
    });
  }),

  http.post('https://test.supabase.co/auth/v1/logout', () => {
    return HttpResponse.json({});
  }),

  http.get('https://test.supabase.co/auth/v1/user', () => {
    return HttpResponse.json({ user: createMockUser() });
  }),

  // Database endpoints
  http.get('https://test.supabase.co/rest/v1/users', () => {
    return HttpResponse.json([createMockUser()]);
  }),

  http.post('https://test.supabase.co/rest/v1/users', () => {
    return HttpResponse.json(createMockUser(), { status: 201 });
  }),

  http.patch('https://test.supabase.co/rest/v1/users', () => {
    return HttpResponse.json(createMockUser());
  }),

  http.get('https://test.supabase.co/rest/v1/posts', () => {
    return HttpResponse.json([createMockPost()]);
  }),

  http.post('https://test.supabase.co/rest/v1/posts', () => {
    return HttpResponse.json(createMockPost(), { status: 201 });
  }),

  http.get('https://test.supabase.co/rest/v1/categories', () => {
    return HttpResponse.json([createMockCategory()]);
  }),

  // Storage endpoints
  http.post('https://test.supabase.co/storage/v1/object/photos/*', () => {
    return HttpResponse.json({
      path: 'test/path/photo.jpg',
      id: 'mock-file-id',
      fullPath: 'photos/test/path/photo.jpg',
    });
  }),

  http.get('https://test.supabase.co/storage/v1/object/public/photos/*', () => {
    return HttpResponse.json({ publicUrl: 'https://example.com/photo.jpg' });
  }),

  // Google Maps API endpoints
  http.get('https://maps.googleapis.com/maps/api/js', () => {
    return HttpResponse.text(`
      window.google = {
        maps: {
          Map: function() { return {}; },
          LatLng: function(lat, lng) { return { lat: () => lat, lng: () => lng }; },
          places: { PlacesService: function() { return {}; } },
          geometry: { spherical: { computeDistanceBetween: () => 1000 } },
          AdvancedMarkerElement: function() { return {}; }
        }
      };
    `);
  }),

  http.get('https://maps.googleapis.com/maps/api/place/nearbysearch/json', () => {
    return HttpResponse.json({
      results: [
        {
          place_id: 'test-place-id',
          name: 'Test Place',
          geometry: {
            location: { lat: 42.3601, lng: -71.0589 },
          },
          types: ['restaurant'],
        },
      ],
      status: 'OK',
    });
  }),
];

// Error handlers for testing error scenarios
export const errorHandlers = [
  http.post('https://test.supabase.co/auth/v1/signup', () => {
    return HttpResponse.json(
      { error: { message: 'Email already registered' } },
      { status: 400 }
    );
  }),

  http.post('https://test.supabase.co/auth/v1/token', () => {
    return HttpResponse.json(
      { error: { message: 'Invalid credentials' } },
      { status: 400 }
    );
  }),

  http.get('https://test.supabase.co/rest/v1/posts', () => {
    return HttpResponse.json(
      { error: { message: 'Database connection failed' } },
      { status: 500 }
    );
  }),
];