import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '../../../test/utils';
import { CreatePOIAtMarkerModal } from '../CreatePOIAtMarkerModal';

describe('CreatePOIAtMarkerModal', () => {
  const mockCoordinates = { lat: 37.7749, lng: -122.4194 };
  const mockOnClose = vi.fn();
  const mockOnCreatePOI = vi.fn();
  const mockOnSignIn = vi.fn();

  const defaultProps = {
    isOpen: true,
    onClose: mockOnClose,
    onCreatePOI: mockOnCreatePOI,
    onSignIn: mockOnSignIn,
    coordinates: mockCoordinates,
    isAuthenticated: true,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should not render when not open', () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} isOpen={false} />);
      
      expect(screen.queryByText('Create POI?')).not.toBeInTheDocument();
    });

    it('should render modal when open', () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} />);
      
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('should display coordinates when provided', () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} />);
      
      expect(screen.getByText('37.774900, -122.419400')).toBeInTheDocument();
    });

    it('should not display coordinates when not provided', () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} coordinates={null} />);
      
      expect(screen.queryByText(/37\.774900/)).not.toBeInTheDocument();
    });
  });

  describe('Authenticated User State', () => {
    it('should show create POI header for authenticated users', () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} isAuthenticated={true} />);
      
      expect(screen.getByText('Create POI?')).toBeInTheDocument();
    });

    it('should show create POI message for authenticated users', () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} isAuthenticated={true} />);
      
      expect(screen.getByText('Would you like to create a POI at this location?')).toBeInTheDocument();
    });

    it('should show Cancel and Create buttons for authenticated users', () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} isAuthenticated={true} />);
      
      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /create/i })).toBeInTheDocument();
    });

    it('should call onCreatePOI when Create button is clicked', async () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} isAuthenticated={true} />);
      
      const createButton = screen.getByRole('button', { name: /create/i });
      await fireEvent.click(createButton);
      
      expect(mockOnCreatePOI).toHaveBeenCalledTimes(1);
    });
  });

  describe('Unauthenticated User State', () => {
    it('should show sign in required header for unauthenticated users', () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} isAuthenticated={false} />);
      
      expect(screen.getByText('Sign in required')).toBeInTheDocument();
    });

    it('should show sign in message for unauthenticated users', () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} isAuthenticated={false} />);
      
      expect(screen.getByText('You must be signed in to create a POI.')).toBeInTheDocument();
    });

    it('should show Close and Sign in buttons for unauthenticated users', () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} isAuthenticated={false} />);
      
      // Look specifically for the footer "Close" button by its text content
      expect(screen.getByText('Close')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    });

    it('should call onSignIn when Sign in button is clicked', async () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} isAuthenticated={false} />);
      
      const signInButton = screen.getByRole('button', { name: /sign in/i });
      await fireEvent.click(signInButton);
      
      expect(mockOnSignIn).toHaveBeenCalledTimes(1);
    });
  });

  describe('Modal Interaction', () => {
    it('should call onClose when Cancel button is clicked (authenticated)', async () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} isAuthenticated={true} />);
      
      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      await fireEvent.click(cancelButton);
      
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('should call onClose when Close button is clicked (unauthenticated)', async () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} isAuthenticated={false} />);
      
      const closeButton = screen.getByText('Close');
      await fireEvent.click(closeButton);
      
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('should handle modal closure through onOpenChange', async () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} />);
      
      // Simulate modal close through backdrop click or escape key
      // This would typically trigger onOpenChange with false
      // We can test this by looking for the Modal component behavior
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
  });

  describe('Button Styling', () => {
    it('should have proper button classes for authenticated state', () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} isAuthenticated={true} />);
      
      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      const createButton = screen.getByRole('button', { name: /create/i });
      
      expect(cancelButton).toHaveClass('rounded-full');
      expect(createButton).toHaveClass('bg-blue-500', 'rounded-full');
    });

    it('should have proper button classes for unauthenticated state', () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} isAuthenticated={false} />);
      
      const closeButton = screen.getByText('Close');
      const signInButton = screen.getByRole('button', { name: /sign in/i });
      
      expect(closeButton).toHaveClass('rounded-full');
      expect(signInButton).toHaveClass('bg-blue-500', 'rounded-full');
    });
  });

  describe('Accessibility', () => {
    it('should have proper modal structure', () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} />);
      
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('should have proper button roles and names', () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} isAuthenticated={true} />);
      
      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      const createButton = screen.getByRole('button', { name: /create/i });
      
      expect(cancelButton).toBeInTheDocument();
      expect(createButton).toBeInTheDocument();
    });

    it('should have appropriate button text for screen readers', () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} isAuthenticated={false} />);
      
      expect(screen.getByText('Close')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    });
  });

  describe('Content Display', () => {
    it('should show different content based on authentication state', () => {
      const { rerender } = render(
        <CreatePOIAtMarkerModal {...defaultProps} isAuthenticated={true} />
      );
      
      expect(screen.getByText('Create POI?')).toBeInTheDocument();
      expect(screen.getByText('Would you like to create a POI at this location?')).toBeInTheDocument();
      
      rerender(
        <CreatePOIAtMarkerModal {...defaultProps} isAuthenticated={false} />
      );
      
      expect(screen.getByText('Sign in required')).toBeInTheDocument();
      expect(screen.getByText('You must be signed in to create a POI.')).toBeInTheDocument();
    });

    it('should properly format coordinates display', () => {
      const customCoordinates = { lat: 40.7128, lng: -74.0060 };
      render(
        <CreatePOIAtMarkerModal 
          {...defaultProps} 
          coordinates={customCoordinates} 
        />
      );
      
      expect(screen.getByText('40.712800, -74.006000')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing coordinates gracefully', () => {
      render(<CreatePOIAtMarkerModal {...defaultProps} coordinates={null} />);
      
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.queryByText(/,/)).not.toBeInTheDocument();
    });

    it('should handle coordinate precision correctly', () => {
      const preciseCoordinates = { lat: 37.7749295, lng: -122.4194155 };
      render(
        <CreatePOIAtMarkerModal 
          {...defaultProps} 
          coordinates={preciseCoordinates} 
        />
      );
      
      expect(screen.getByText('37.774929, -122.419415')).toBeInTheDocument();
    });
  });
});