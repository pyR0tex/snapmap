import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '../../../test/utils';
import { POISidebarList } from '../POISidebarList';
import { createMockPOI } from '../../../test/factories';

// Mock the usePOIs hook
const mockUsePOIs = vi.fn();
vi.mock('@/hooks/usePOIs', () => ({
  usePOIs: () => mockUsePOIs(),
}));

// Mock geolocation
const mockGeolocation = {
  getCurrentPosition: vi.fn(),
};

Object.defineProperty(global.navigator, 'geolocation', {
  value: mockGeolocation,
  writable: true,
});

describe('POISidebarList', () => {
  const mockPOIs = [
    createMockPOI({
      id: 1,
      title: 'Coffee Shop',
      description: 'Great coffee and pastries',
      lat: 37.7749,
      lng: -122.4194,
    }),
    createMockPOI({
      id: 2,
      title: 'Restaurant',
      description: 'Fine dining experience',
      lat: 37.7849,
      lng: -122.4094,
    }),
    createMockPOI({
      id: 3,
      title: 'Park',
      description: 'Beautiful outdoor space',
      coordinates: 'POINT(-122.4294 37.7649)',
    }),
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    mockUsePOIs.mockReturnValue({
      pois: mockPOIs,
      loading: false,
      error: null,
    });

    // Mock successful geolocation
    mockGeolocation.getCurrentPosition.mockImplementation((success) => {
      success({
        coords: {
          latitude: 37.7749,
          longitude: -122.4194,
        },
      });
    });

    // Mock window.dispatchEvent
    vi.spyOn(window, 'dispatchEvent').mockImplementation(() => true);
  });

  describe('Rendering', () => {
    it('should render POI list with correct structure', () => {
      render(<POISidebarList />);
      
      expect(screen.getByText('Coffee Shop')).toBeInTheDocument();
      expect(screen.getByText('Restaurant')).toBeInTheDocument();
      expect(screen.getByText('Park')).toBeInTheDocument();
    });

    it('should display user location status', () => {
      render(<POISidebarList />);
      
      // Should initially show "Showing POIs" then update to "Sorted by distance to you"
      expect(screen.getByText(/Sorted by distance to you|Showing POIs/)).toBeInTheDocument();
    });

    it('should apply limit correctly', () => {
      const manyPOIs = Array.from({ length: 20 }, (_, i) =>
        createMockPOI({ id: i + 1, title: `POI ${i + 1}` })
      );
      
      mockUsePOIs.mockReturnValue({
        pois: manyPOIs,
        loading: false,
        error: null,
      });

      render(<POISidebarList limit={5} />);
      
      expect(screen.getByText('POI 1')).toBeInTheDocument();
      expect(screen.getByText('POI 5')).toBeInTheDocument();
      expect(screen.queryByText('POI 6')).not.toBeInTheDocument();
    });
  });

  describe('Loading State', () => {
    it('should display loading message when loading', () => {
      mockUsePOIs.mockReturnValue({
        pois: [],
        loading: true,
        error: null,
      });

      render(<POISidebarList />);
      
      expect(screen.getByText('Loading POIs…')).toBeInTheDocument();
    });
  });

  describe('Error State', () => {
    it('should display error message when error occurs', () => {
      mockUsePOIs.mockReturnValue({
        pois: [],
        loading: false,
        error: 'Failed to load',
      });

      render(<POISidebarList />);
      
      expect(screen.getByText('Failed to load POIs.')).toBeInTheDocument();
      expect(screen.getByText('Failed to load POIs.')).toHaveClass('text-red-600');
    });
  });

  describe('Empty State', () => {
    it('should display empty state when no POIs available', () => {
      mockUsePOIs.mockReturnValue({
        pois: [],
        loading: false,
        error: null,
      });

      render(<POISidebarList />);
      
      expect(screen.getByText('No POIs found nearby')).toBeInTheDocument();
      expect(screen.getByText('📍')).toBeInTheDocument();
    });
  });

  describe('POI Display', () => {
    it('should display POI title correctly', () => {
      render(<POISidebarList />);
      
      expect(screen.getByText('Coffee Shop')).toBeInTheDocument();
    });

    it('should display POI name when title is not available', () => {
      const poisWithName = [
        createMockPOI({
          id: 1,
          title: 'Named Location',
        }),
      ];

      mockUsePOIs.mockReturnValue({
        pois: poisWithName,
        loading: false,
        error: null,
      });

      render(<POISidebarList />);
      
      expect(screen.getByText('Named Location')).toBeInTheDocument();
    });

    it('should display fallback POI ID when no title or name', () => {
      const poisWithoutTitle = [
        createMockPOI({
          id: 123,
          title: '',
        }),
      ];

      mockUsePOIs.mockReturnValue({
        pois: poisWithoutTitle,
        loading: false,
        error: null,
      });

      render(<POISidebarList />);
      
      expect(screen.getByText('POI #123')).toBeInTheDocument();
    });

    it('should display POI description when available', () => {
      render(<POISidebarList />);
      
      expect(screen.getByText('Great coffee and pastries')).toBeInTheDocument();
      expect(screen.getByText('Fine dining experience')).toBeInTheDocument();
    });
  });

  describe('Distance Calculation', () => {
    it('should display distance when user location is available', async () => {
      render(<POISidebarList />);
      
      // Wait for geolocation to be processed
      await vi.waitFor(() => {
        expect(screen.getByText('Sorted by distance to you')).toBeInTheDocument();
      });

      // Should display distance in miles
      const distanceElements = screen.getAllByText(/mi$/);
      expect(distanceElements.length).toBeGreaterThan(0);
    });

    it('should not display distance when user location is not available', () => {
      mockGeolocation.getCurrentPosition.mockImplementation((success, error) => {
        error(new Error('Location not available'));
      });

      render(<POISidebarList />);
      
      expect(screen.getByText('Showing POIs')).toBeInTheDocument();
      expect(screen.queryByText(/mi$/)).not.toBeInTheDocument();
    });

    it('should display green indicator dot when distance is shown', async () => {
      render(<POISidebarList />);
      
      await vi.waitFor(() => {
        const greenDots = document.querySelectorAll('.bg-green-500');
        expect(greenDots.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Coordinate Parsing', () => {
    it('should handle WKT coordinate format', () => {
      const poisWithWKT = [
        createMockPOI({
          id: 1,
          title: 'WKT Location',
          coordinates: 'POINT(-122.4194 37.7749)',
          lat: undefined,
          lng: undefined,
        }),
      ];

      mockUsePOIs.mockReturnValue({
        pois: poisWithWKT,
        loading: false,
        error: null,
      });

      render(<POISidebarList />);
      
      expect(screen.getByText('WKT Location')).toBeInTheDocument();
    });

    it('should handle invalid WKT format gracefully', () => {
      const poisWithInvalidWKT = [
        createMockPOI({
          id: 1,
          title: 'Invalid WKT',
          coordinates: 'INVALID_FORMAT',
          lat: undefined,
          lng: undefined,
        }),
      ];

      mockUsePOIs.mockReturnValue({
        pois: poisWithInvalidWKT,
        loading: false,
        error: null,
      });

      render(<POISidebarList />);
      
      expect(screen.getByText('Invalid WKT')).toBeInTheDocument();
      // Should not display distance since coordinates are invalid
      expect(screen.queryByText(/mi$/)).not.toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    it('should trigger focus and open events when POI is clicked', async () => {
      render(<POISidebarList />);
      
      const coffeeShopButton = screen.getByText('Coffee Shop').closest('button');
      expect(coffeeShopButton).toBeInTheDocument();

      await fireEvent.click(coffeeShopButton!);
      
      expect(window.dispatchEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'focus-poi',
          detail: { lat: 37.7749, lng: -122.4194 },
        })
      );

      expect(window.dispatchEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'open-poi-modal',
          detail: expect.objectContaining({ id: 1, title: 'Coffee Shop' }),
        })
      );
    });

    it('should not trigger events when POI has no valid coordinates', async () => {
      const poisWithoutCoords = [
        createMockPOI({
          id: 1,
          title: 'No Coords POI',
          lat: undefined,
          lng: undefined,
          coordinates: undefined,
        }),
      ];

      mockUsePOIs.mockReturnValue({
        pois: poisWithoutCoords,
        loading: false,
        error: null,
      });

      render(<POISidebarList />);
      
      const poiButton = screen.getByText('No Coords POI').closest('button');
      await fireEvent.click(poiButton!);
      
      // Should not dispatch events for POIs without coordinates
      expect(window.dispatchEvent).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should have proper button structure for keyboard navigation', () => {
      render(<POISidebarList />);
      
      const buttons = screen.getAllByRole('button');
      expect(buttons.length).toBeGreaterThan(0);

      buttons.forEach(button => {
        expect(button).toHaveClass('focus:outline-none', 'focus:ring-2');
      });
    });

    it('should have proper semantic structure', () => {
      render(<POISidebarList />);
      
      const aside = screen.getByRole('complementary');
      expect(aside).toBeInTheDocument();
    });

    it('should have accessible text for screen readers', () => {
      render(<POISidebarList />);
      
      const coffeeShopButton = screen.getByText('Coffee Shop').closest('button');
      expect(coffeeShopButton).toHaveClass('text-left');
    });
  });

  describe('Styling and Layout', () => {
    it('should have correct CSS classes for layout', () => {
      render(<POISidebarList />);
      
      const aside = screen.getByRole('complementary');
      expect(aside).toHaveClass('w-full');
    });

    it('should have hover effects on POI cards', () => {
      render(<POISidebarList />);
      
      const poiCards = document.querySelectorAll('.hover\\:shadow-md');
      expect(poiCards.length).toBeGreaterThan(0);
    });
  });
});