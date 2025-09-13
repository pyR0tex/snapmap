import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '../../../test/utils';
import { CreatePOIFormModal } from '../CreatePOIFormModal';
import { createMockCategory } from '../../../test/factories';

// Mock the useCategories hook
const mockUseCategories = vi.fn();
vi.mock('@/hooks/useCategories', () => ({
  useCategories: () => mockUseCategories(),
}));

describe('CreatePOIFormModal', () => {
  const mockCategories = [
    createMockCategory({ id: 1, name: 'Restaurant' }),
    createMockCategory({ id: 2, name: 'Coffee Shop' }),
    createMockCategory({ id: 3, name: 'Park' }),
  ];

  const mockCoordinates = { lat: 37.7749, lng: -122.4194 };
  const mockOnClose = vi.fn();
  const mockOnSubmit = vi.fn();

  const defaultProps = {
    isOpen: true,
    onClose: mockOnClose,
    onSubmit: mockOnSubmit,
    coordinates: mockCoordinates,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseCategories.mockReturnValue({
      categories: mockCategories,
      loading: false,
    });
    mockOnSubmit.mockResolvedValue({ success: true });
  });

  describe('Rendering', () => {
    it('should not render when not open', () => {
      render(<CreatePOIFormModal {...defaultProps} isOpen={false} />);
      
      expect(screen.queryByText('Create POI')).not.toBeInTheDocument();
    });

    it('should render modal when open', () => {
      render(<CreatePOIFormModal {...defaultProps} />);
      
      // Check for modal header (more specific than getByText which finds multiple)
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
      // For HeroUI Autocomplete, we need to find by placeholder or combobox role
      expect(screen.getByRole('combobox', { name: /category/i })).toBeInTheDocument();
    });

    it('should display coordinates when provided', () => {
      render(<CreatePOIFormModal {...defaultProps} />);
      
      expect(screen.getByText('37.774900, -122.419400')).toBeInTheDocument();
    });

    it('should not display coordinates when not provided', () => {
      render(<CreatePOIFormModal {...defaultProps} coordinates={null} />);
      
      expect(screen.queryByText(/37\.774900/)).not.toBeInTheDocument();
    });

    it('should render form fields with correct attributes', () => {
      render(<CreatePOIFormModal {...defaultProps} />);
      
      const titleInput = screen.getByLabelText(/title/i);
      const descriptionInput = screen.getByLabelText(/description/i);
      
      expect(titleInput).toBeRequired();
      expect(titleInput).toHaveAttribute('maxlength', '120');
      expect(descriptionInput).toHaveAttribute('maxlength', '600');
    });

    it('should show loading state for categories', () => {
      mockUseCategories.mockReturnValue({
        categories: [],
        loading: true,
      });

      render(<CreatePOIFormModal {...defaultProps} />);
      
      // HeroUI Autocomplete shows loading state via placeholder or loading indicator
      expect(screen.getByRole('combobox', { name: /category/i })).toHaveAttribute('placeholder', 'Loading categories...');
    });
  });

  describe('Form Interaction', () => {
    it('should update title field when typing', async () => {
      render(<CreatePOIFormModal {...defaultProps} />);
      
      const titleInput = screen.getByLabelText(/title/i) as HTMLInputElement;
      await fireEvent.change(titleInput, { target: { value: 'Coffee Shop' } });
      
      expect(titleInput.value).toBe('Coffee Shop');
    });

    it('should update description field when typing', async () => {
      render(<CreatePOIFormModal {...defaultProps} />);
      
      const descriptionInput = screen.getByLabelText(/description/i) as HTMLTextAreaElement;
      await fireEvent.change(descriptionInput, { target: { value: 'Great coffee here' } });
      
      expect(descriptionInput.value).toBe('Great coffee here');
    });

    it('should allow category selection', async () => {
      render(<CreatePOIFormModal {...defaultProps} />);
      
      const categoryInput = screen.getByRole('combobox', { name: /category/i });
      await fireEvent.click(categoryInput);
      
      // Wait for options to appear after clicking
      const restaurantOption = await screen.findByText('Restaurant');
      await fireEvent.click(restaurantOption);
      
      // Check that the value was selected - for HeroUI might need different approach
      await waitFor(() => {
        expect(categoryInput).toHaveAttribute('value', '1'); // The ID of the Restaurant category
      });
    });
  });

  describe('Form Validation', () => {
    it('should show error when title is empty', async () => {
      render(<CreatePOIFormModal {...defaultProps} />);
      
      const submitButton = screen.getByText('Create POI');
      await fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Title is required')).toBeInTheDocument();
      });
      
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('should show error when category is not selected', async () => {
      render(<CreatePOIFormModal {...defaultProps} />);
      
      const titleInput = screen.getByLabelText(/title/i);
      await fireEvent.change(titleInput, { target: { value: 'Test POI' } });
      
      const submitButton = screen.getByText('Create POI');
      await fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Please select a category')).toBeInTheDocument();
      });
      
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('should clear validation errors when fields are corrected', async () => {
      render(<CreatePOIFormModal {...defaultProps} />);
      
      // First trigger validation error
      const submitButton = screen.getByText('Create POI');
      await fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Title is required')).toBeInTheDocument();
      });
      
      // Fix the error by entering title
      const titleInput = screen.getByLabelText(/title/i);
      await fireEvent.change(titleInput, { target: { value: 'Test POI' } });
      
      // Select category
      const categoryInput = screen.getByRole('combobox', { name: /category/i });
      await fireEvent.click(categoryInput);
      const restaurantOption = screen.getByText('Restaurant');
      await fireEvent.click(restaurantOption);
      
      // Try submit again - error should be cleared
      await fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.queryByText('Title is required')).not.toBeInTheDocument();
      });
    });
  });

  describe('Form Submission', () => {
    const fillValidForm = async () => {
      const titleInput = screen.getByLabelText(/title/i);
      const descriptionInput = screen.getByLabelText(/description/i);
      const categoryInput = screen.getByRole('combobox', { name: /category/i });
      
      await fireEvent.change(titleInput, { target: { value: 'Test Coffee Shop' } });
      await fireEvent.change(descriptionInput, { target: { value: 'Great coffee and pastries' } });
      
      await fireEvent.click(categoryInput);
      const restaurantOption = screen.getByText('Restaurant');
      await fireEvent.click(restaurantOption);
    };

    it('should call onSubmit with correct data on successful submission', async () => {
      render(<CreatePOIFormModal {...defaultProps} />);
      
      await fillValidForm();
      
      const submitButton = screen.getByText('Create POI');
      await fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          'Test Coffee Shop',
          'Great coffee and pastries',
          1
        );
      });
    });

    it('should show loading state during submission', async () => {
      let resolveSubmit: (value: any) => void;
      const submitPromise = new Promise((resolve) => {
        resolveSubmit = resolve;
      });
      mockOnSubmit.mockReturnValue(submitPromise);

      render(<CreatePOIFormModal {...defaultProps} />);
      
      await fillValidForm();
      
      const submitButton = screen.getByText('Create POI');
      await fireEvent.click(submitButton);
      
      expect(screen.getByText('Creating...')).toBeInTheDocument();
      expect(submitButton).toBeDisabled();
      
      // Resolve the promise
      resolveSubmit!({ success: true });
      
      await waitFor(() => {
        expect(screen.queryByText('Creating...')).not.toBeInTheDocument();
      });
    });

    it('should close modal on successful submission', async () => {
      render(<CreatePOIFormModal {...defaultProps} />);
      
      await fillValidForm();
      
      const submitButton = screen.getByText('Create POI');
      await fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalledTimes(1);
      });
    });

    it('should display error message when submission fails', async () => {
      const errorMessage = 'Failed to create POI';
      mockOnSubmit.mockResolvedValue({ success: false, error: errorMessage });

      render(<CreatePOIFormModal {...defaultProps} />);
      
      await fillValidForm();
      
      const submitButton = screen.getByText('Create POI');
      await fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText(errorMessage)).toBeInTheDocument();
      });
      
      expect(mockOnClose).not.toHaveBeenCalled();
    });

    it('should handle submission errors gracefully', async () => {
      mockOnSubmit.mockRejectedValue(new Error('Network error'));

      render(<CreatePOIFormModal {...defaultProps} />);
      
      await fillValidForm();
      
      const submitButton = screen.getByText('Create POI');
      await fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Network error')).toBeInTheDocument();
      });
    });

    it('should trim whitespace from title and description', async () => {
      render(<CreatePOIFormModal {...defaultProps} />);
      
      const titleInput = screen.getByLabelText(/title/i);
      const descriptionInput = screen.getByLabelText(/description/i);
      const categoryInput = screen.getByRole('combobox', { name: /category/i });
      
      await fireEvent.change(titleInput, { target: { value: '  Test POI  ' } });
      await fireEvent.change(descriptionInput, { target: { value: '  Test description  ' } });
      
      await fireEvent.click(categoryInput);
      const restaurantOption = screen.getByText('Restaurant');
      await fireEvent.click(restaurantOption);
      
      const submitButton = screen.getByText('Create POI');
      await fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          'Test POI',
          'Test description',
          1
        );
      });
    });
  });

  describe('Modal Interaction', () => {
    it('should call onClose when cancel button is clicked', async () => {
      render(<CreatePOIFormModal {...defaultProps} />);
      
      const cancelButton = screen.getByText('Cancel');
      await fireEvent.click(cancelButton);
      
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('should reset form when modal is closed and reopened', async () => {
      const { rerender } = render(<CreatePOIFormModal {...defaultProps} />);
      
      // Fill form
      const titleInput = screen.getByLabelText(/title/i);
      await fireEvent.change(titleInput, { target: { value: 'Test POI' } });
      
      // Close modal
      const cancelButton = screen.getByText('Cancel');
      await fireEvent.click(cancelButton);
      
      // Reopen modal
      rerender(<CreatePOIFormModal {...defaultProps} isOpen={false} />);
      rerender(<CreatePOIFormModal {...defaultProps} isOpen={true} />);
      
      // Form should be reset
      const newTitleInput = screen.getByLabelText(/title/i) as HTMLInputElement;
      expect(newTitleInput.value).toBe('');
    });
  });

  describe('Accessibility', () => {
    it('should have proper modal structure', () => {
      render(<CreatePOIFormModal {...defaultProps} />);
      
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Create POI')).toBeInTheDocument();
    });

    it('should have proper form labels', () => {
      render(<CreatePOIFormModal {...defaultProps} />);
      
      expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
      expect(screen.getByRole('combobox', { name: /category/i })).toBeInTheDocument();
    });

    it('should have proper button roles', () => {
      render(<CreatePOIFormModal {...defaultProps} />);
      
      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      const submitButton = screen.getByRole('button', { name: /create poi/i });
      
      expect(cancelButton).toBeInTheDocument();
      expect(submitButton).toBeInTheDocument();
    });
  });
});