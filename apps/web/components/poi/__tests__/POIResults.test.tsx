import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '../../../test/utils';
import { POIResults } from '../POIResults';
import { createMockPOI } from '../../../test/factories';

describe('POIResults', () => {
  const mockOnClearResults = vi.fn();
  const defaultProps = {
    pois: [],
    loading: false,
    error: null,
    searchTerm: '',
    onClearResults: mockOnClearResults,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Loading State', () => {
    it('should display loading skeleton when loading is true', () => {
      render(<POIResults {...defaultProps} loading={true} />);
      
      // Check for loading skeleton elements
      const skeletonElements = document.querySelectorAll('.animate-pulse');
      expect(skeletonElements.length).toBeGreaterThan(0);
      
      // Should not show results when loading
      expect(screen.queryByText('Search Results')).not.toBeInTheDocument();
    });
  });

  describe('Error State', () => {
    it('should display error message when error is present', () => {
      const errorMessage = 'Failed to fetch POIs';
      render(<POIResults {...defaultProps} error={errorMessage} />);
      
      expect(screen.getByText(`Error searching POIs: ${errorMessage}`)).toBeInTheDocument();
      expect(screen.getByText(`Error searching POIs: ${errorMessage}`).closest('div')).toHaveClass('text-red-600');
    });

    it('should not display results when there is an error', () => {
      const errorMessage = 'Failed to fetch POIs';
      render(<POIResults {...defaultProps} error={errorMessage} pois={[createMockPOI()]} />);
      
      expect(screen.getByText(`Error searching POIs: ${errorMessage}`)).toBeInTheDocument();
      expect(screen.queryByText(/search results/i)).not.toBeInTheDocument();
    });
  });

  describe('Results Header', () => {
    it('should display search results header without search term', () => {
      render(<POIResults {...defaultProps} pois={[createMockPOI()]} />);
      
      expect(screen.getByText('Search Results')).toBeInTheDocument();
      expect(screen.getByText('1 result found')).toBeInTheDocument();
    });

    it('should display search results header with search term', () => {
      const searchTerm = 'coffee shop';
      render(<POIResults {...defaultProps} pois={[createMockPOI()]} searchTerm={searchTerm} />);
      
      expect(screen.getByText(`Search Results for "${searchTerm}"`)).toBeInTheDocument();
    });

    it('should display correct result count for multiple results', () => {
      const pois = [createMockPOI({ id: 1 }), createMockPOI({ id: 2 })];
      render(<POIResults {...defaultProps} pois={pois} />);
      
      expect(screen.getByText('2 results found')).toBeInTheDocument();
    });

    it('should call onClearResults when clear button is clicked', async () => {
      render(<POIResults {...defaultProps} pois={[createMockPOI()]} />);
      
      const clearButton = screen.getByText('Clear Results');
      await fireEvent.click(clearButton);
      
      expect(mockOnClearResults).toHaveBeenCalledTimes(1);
    });
  });

  describe('Empty Results', () => {
    it('should display empty state when no POIs found', () => {
      render(<POIResults {...defaultProps} pois={[]} />);
      
      expect(screen.getByText('No points of interest found')).toBeInTheDocument();
      expect(screen.getByText('0 results found')).toBeInTheDocument();
    });

    it('should display empty state with search term', () => {
      const searchTerm = 'nonexistent';
      render(<POIResults {...defaultProps} pois={[]} searchTerm={searchTerm} />);
      
      expect(screen.getByText(`No points of interest found matching "${searchTerm}"`)).toBeInTheDocument();
    });

    it('should display MapPin icon in empty state', () => {
      render(<POIResults {...defaultProps} pois={[]} />);
      
      // Check that MapPin icon is rendered (Lucide icons render as SVG)
      const mapPinIcon = document.querySelector('svg');
      expect(mapPinIcon).toBeInTheDocument();
    });
  });

  describe('POI List Display', () => {
    it('should display POI information correctly', () => {
      const poi = createMockPOI({
        title: 'Test Coffee Shop',
        description: 'A great place for coffee',
        lat: 37.7749,
        lng: -122.4194,
      });
      
      render(<POIResults {...defaultProps} pois={[poi]} />);
      
      expect(screen.getByText('Test Coffee Shop')).toBeInTheDocument();
      expect(screen.getByText('A great place for coffee')).toBeInTheDocument();
      expect(screen.getByText('37.7749, -122.4194')).toBeInTheDocument();
    });

    it('should display POI without description', () => {
      const poi = createMockPOI({
        title: 'Simple POI',
        description: undefined,
      });
      
      render(<POIResults {...defaultProps} pois={[poi]} />);
      
      expect(screen.getByText('Simple POI')).toBeInTheDocument();
      expect(screen.queryByText(/description/)).not.toBeInTheDocument();
    });

    it('should display coordinates when lat/lng are available', () => {
      const poi = createMockPOI({
        lat: 40.7128,
        lng: -74.0060,
      });
      
      render(<POIResults {...defaultProps} pois={[poi]} />);
      
      expect(screen.getByText('40.7128, -74.0060')).toBeInTheDocument();
    });

    it('should not display coordinates when lat/lng are not available', () => {
      const poi = createMockPOI({
        lat: undefined,
        lng: undefined,
      });
      
      render(<POIResults {...defaultProps} pois={[poi]} />);
      
      expect(screen.queryByText(/,/)).not.toBeInTheDocument();
    });

    it('should display creation date', () => {
      const poi = createMockPOI({
        created_at: '2023-01-15T12:00:00Z',
      });
      
      render(<POIResults {...defaultProps} pois={[poi]} />);
      
      expect(screen.getByText('1/15/2023')).toBeInTheDocument();
    });

    it('should display POI ID for testing purposes', () => {
      const poi = createMockPOI({ id: 123 });
      
      render(<POIResults {...defaultProps} pois={[poi]} />);
      
      expect(screen.getByText('ID: 123')).toBeInTheDocument();
    });

    it('should render multiple POIs correctly', () => {
      const pois = [
        createMockPOI({ title: 'First POI', id: 1 }),
        createMockPOI({ title: 'Second POI', id: 2 }),
        createMockPOI({ title: 'Third POI', id: 3 }),
      ];
      
      render(<POIResults {...defaultProps} pois={pois} />);
      
      expect(screen.getByText('First POI')).toBeInTheDocument();
      expect(screen.getByText('Second POI')).toBeInTheDocument();
      expect(screen.getByText('Third POI')).toBeInTheDocument();
      expect(screen.getByText('3 results found')).toBeInTheDocument();
    });
  });

  describe('Styling and Layout', () => {
    it('should have proper CSS classes for layout', () => {
      const poi = createMockPOI();
      render(<POIResults {...defaultProps} pois={[poi]} />);
      
      // Find the main container element
      const container = document.querySelector('.flex.flex-col.h-full.overflow-hidden');
      expect(container).toBeInTheDocument();
    });

    it('should have hover effects on POI cards', () => {
      const poi = createMockPOI();
      render(<POIResults {...defaultProps} pois={[poi]} />);
      
      // Find POI card with hover effects
      const poiCard = document.querySelector('.hover\\:shadow-md.transition-shadow');
      expect(poiCard).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper heading structure', () => {
      render(<POIResults {...defaultProps} pois={[createMockPOI()]} />);
      
      const heading = screen.getByRole('heading', { level: 3 });
      expect(heading).toHaveTextContent('Search Results');
    });

    it('should have accessible button for clearing results', () => {
      render(<POIResults {...defaultProps} pois={[createMockPOI()]} />);
      
      const clearButton = screen.getByRole('button', { name: /clear results/i });
      expect(clearButton).toBeInTheDocument();
    });
  });
});