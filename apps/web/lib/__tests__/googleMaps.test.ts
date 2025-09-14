import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mapOptionsCenterZoom } from '../googleMaps';

describe('Google Maps Utilities', () => {
  beforeEach(() => {
    // Reset modules to ensure fresh imports
    vi.resetModules();
    
    // Mock environment variables
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY = 'test-api-key';
    process.env.NEXT_PUBLIC_GOOGLE_MAP_ID = 'test-map-id';
  });

  describe('mapOptionsCenterZoom', () => {
    it('should create map options with center and zoom', async () => {
      const center = { lat: 42.3601, lng: -71.0589 };
      const zoom = 15;

      const { mapOptionsCenterZoom } = await import('../googleMaps');
      const options = mapOptionsCenterZoom(center, zoom);

      expect(options).toEqual({
        center,
        zoom,
        mapId: 'test-map-id',
      });
    });

    it('should include mapId from environment variable', async () => {
      process.env.NEXT_PUBLIC_GOOGLE_MAP_ID = 'custom-map-id';
      
      const center = { lat: 40.7128, lng: -74.0060 };
      const zoom = 12;

      const { mapOptionsCenterZoom } = await import('../googleMaps');
      const options = mapOptionsCenterZoom(center, zoom);

      expect(options.mapId).toBe('custom-map-id');
    });

    it('should set mapId to undefined when environment variable is not set', async () => {
      delete process.env.NEXT_PUBLIC_GOOGLE_MAP_ID;
      
      const center = { lat: 40.7128, lng: -74.0060 };
      const zoom = 12;

      const { mapOptionsCenterZoom } = await import('../googleMaps');
      const options = mapOptionsCenterZoom(center, zoom);

      expect(options.mapId).toBeUndefined();
    });

    it('should handle different coordinate values', async () => {
      const testCases = [
        { center: { lat: 0, lng: 0 }, zoom: 1 },
        { center: { lat: -90, lng: -180 }, zoom: 20 },
        { center: { lat: 90, lng: 180 }, zoom: 5 },
        { center: { lat: 42.3601, lng: -71.0589 }, zoom: 15 },
      ];

      const { mapOptionsCenterZoom } = await import('../googleMaps');
      
      testCases.forEach(({ center, zoom }) => {
        const options = mapOptionsCenterZoom(center, zoom);
        
        expect(options.center).toEqual(center);
        expect(options.zoom).toBe(zoom);
      });
    });

    it('should preserve exact coordinate precision', async () => {
      const center = { lat: 42.36008949, lng: -71.05890769 };
      const zoom = 18;

      const { mapOptionsCenterZoom } = await import('../googleMaps');
      const options = mapOptionsCenterZoom(center, zoom);

      expect(options.center?.lat).toBe(42.36008949);
      expect(options.center?.lng).toBe(-71.05890769);
      expect(options.zoom).toBe(18);
    });

    it('should handle edge cases for zoom levels', async () => {
      const center = { lat: 42.3601, lng: -71.0589 };
      const { mapOptionsCenterZoom } = await import('../googleMaps');
      
      // Test minimum zoom
      const minZoomOptions = mapOptionsCenterZoom(center, 0);
      expect(minZoomOptions.zoom).toBe(0);
      
      // Test maximum zoom
      const maxZoomOptions = mapOptionsCenterZoom(center, 21);
      expect(maxZoomOptions.zoom).toBe(21);
    });

    it('should create new object each time (not cached)', async () => {
      const center = { lat: 42.3601, lng: -71.0589 };
      const zoom = 15;
      const { mapOptionsCenterZoom } = await import('../googleMaps');

      const options1 = mapOptionsCenterZoom(center, zoom);
      const options2 = mapOptionsCenterZoom(center, zoom);

      expect(options1).not.toBe(options2); // Different object references
      expect(options1).toEqual(options2); // But same content
    });
  });
});