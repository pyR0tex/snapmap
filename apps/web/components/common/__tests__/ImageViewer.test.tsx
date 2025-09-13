import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '../../../test/utils';
import { ImageViewer } from '../ImageViewer';

// Mock createPortal since we're not testing in a real DOM environment
vi.mock('react-dom', async () => {
  const actual = await vi.importActual('react-dom');
  return {
    ...actual,
    createPortal: (children: React.ReactNode) => children,
  };
});

describe('ImageViewer', () => {
  const mockPhotos = [
    { id: 1, url: 'https://example.com/photo1.jpg' },
    { id: 2, url: 'https://example.com/photo2.jpg' },
    { id: 3, url: 'https://example.com/photo3.jpg' },
  ];

  const mockOnClose = vi.fn();

  const defaultProps = {
    isOpen: true,
    photos: mockPhotos,
    initialIndex: 0,
    onClose: mockOnClose,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should not render when not open', () => {
      render(<ImageViewer {...defaultProps} isOpen={false} />);
      
      expect(screen.queryByRole('img')).not.toBeInTheDocument();
    });

    it('should not render when no photos provided', () => {
      render(<ImageViewer {...defaultProps} photos={[]} />);
      
      expect(screen.queryByRole('img')).not.toBeInTheDocument();
    });

    it('should render when open with photos', () => {
      render(<ImageViewer {...defaultProps} />);
      
      expect(screen.getByAltText('Image 1 of 3')).toBeInTheDocument();
    });

    it('should display the correct initial image', () => {
      render(<ImageViewer {...defaultProps} initialIndex={1} />);
      
      const image = screen.getByAltText('Image 2 of 3');
      expect(image).toHaveAttribute('src', 'https://example.com/photo2.jpg');
    });
  });

  describe('Navigation Controls', () => {
    it('should show navigation buttons when multiple photos', () => {
      render(<ImageViewer {...defaultProps} />);
      
      expect(screen.getByLabelText('Previous image')).toBeInTheDocument();
      expect(screen.getByLabelText('Next image')).toBeInTheDocument();
    });

    it('should not show navigation buttons when single photo', () => {
      const singlePhoto = [{ id: 1, url: 'https://example.com/photo1.jpg' }];
      render(<ImageViewer {...defaultProps} photos={singlePhoto} />);
      
      expect(screen.queryByLabelText('Previous image')).not.toBeInTheDocument();
      expect(screen.queryByLabelText('Next image')).not.toBeInTheDocument();
    });

    it('should show close button', () => {
      render(<ImageViewer {...defaultProps} />);
      
      expect(screen.getByLabelText('Close image viewer')).toBeInTheDocument();
    });

    it('should navigate to next image when next button clicked', async () => {
      render(<ImageViewer {...defaultProps} />);
      
      const nextButton = screen.getByLabelText('Next image');
      await fireEvent.click(nextButton);
      
      const image = screen.getByAltText('Image 2 of 3');
      expect(image).toHaveAttribute('src', 'https://example.com/photo2.jpg');
    });

    it('should navigate to previous image when previous button clicked', async () => {
      render(<ImageViewer {...defaultProps} initialIndex={1} />);
      
      const prevButton = screen.getByLabelText('Previous image');
      await fireEvent.click(prevButton);
      
      const image = screen.getByAltText('Image 1 of 3');
      expect(image).toHaveAttribute('src', 'https://example.com/photo1.jpg');
    });

    it('should wrap around to last image when going previous from first', async () => {
      render(<ImageViewer {...defaultProps} initialIndex={0} />);
      
      const prevButton = screen.getByLabelText('Previous image');
      await fireEvent.click(prevButton);
      
      const image = screen.getByAltText('Image 3 of 3');
      expect(image).toHaveAttribute('src', 'https://example.com/photo3.jpg');
    });

    it('should wrap around to first image when going next from last', async () => {
      render(<ImageViewer {...defaultProps} initialIndex={2} />);
      
      const nextButton = screen.getByLabelText('Next image');
      await fireEvent.click(nextButton);
      
      const image = screen.getByAltText('Image 1 of 3');
      expect(image).toHaveAttribute('src', 'https://example.com/photo1.jpg');
    });
  });

  describe('Thumbnails', () => {
    it('should show thumbnails when multiple photos', () => {
      render(<ImageViewer {...defaultProps} />);
      
      const thumbnails = screen.getAllByLabelText(/View image \d+/);
      expect(thumbnails).toHaveLength(3);
    });

    it('should not show thumbnails when single photo', () => {
      const singlePhoto = [{ id: 1, url: 'https://example.com/photo1.jpg' }];
      render(<ImageViewer {...defaultProps} photos={singlePhoto} />);
      
      expect(screen.queryByLabelText(/View image \d+/)).not.toBeInTheDocument();
    });

    it('should navigate to clicked thumbnail', async () => {
      render(<ImageViewer {...defaultProps} />);
      
      const thirdThumbnail = screen.getByLabelText('View image 3');
      await fireEvent.click(thirdThumbnail);
      
      const image = screen.getByRole('img', { name: /Image 3 of 3/ });
      expect(image).toHaveAttribute('src', 'https://example.com/photo3.jpg');
    });

    it('should highlight current thumbnail', () => {
      render(<ImageViewer {...defaultProps} initialIndex={1} />);
      
      const thumbnails = screen.getAllByLabelText(/View image \d+/);
      expect(thumbnails[1]).toHaveClass('border-white', 'scale-110');
      expect(thumbnails[0]).toHaveClass('border-white/50');
      expect(thumbnails[2]).toHaveClass('border-white/50');
    });
  });

  describe('Image Counter', () => {
    it('should show image counter when multiple photos', () => {
      render(<ImageViewer {...defaultProps} />);
      
      expect(screen.getByText('1 / 3')).toBeInTheDocument();
    });

    it('should not show image counter when single photo', () => {
      const singlePhoto = [{ id: 1, url: 'https://example.com/photo1.jpg' }];
      render(<ImageViewer {...defaultProps} photos={singlePhoto} />);
      
      expect(screen.queryByText('1 / 1')).not.toBeInTheDocument();
    });

    it('should update counter when navigating', async () => {
      render(<ImageViewer {...defaultProps} />);
      
      expect(screen.getByText('1 / 3')).toBeInTheDocument();
      
      const nextButton = screen.getByLabelText('Next image');
      await fireEvent.click(nextButton);
      
      expect(screen.getByText('2 / 3')).toBeInTheDocument();
    });
  });

  describe('Keyboard Navigation', () => {
    it('should close on Escape key', async () => {
      render(<ImageViewer {...defaultProps} />);
      
      await fireEvent.keyDown(window, { key: 'Escape' });
      
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('should navigate next on ArrowRight key', async () => {
      render(<ImageViewer {...defaultProps} />);
      
      await fireEvent.keyDown(window, { key: 'ArrowRight' });
      
      const image = screen.getByAltText('Image 2 of 3');
      expect(image).toHaveAttribute('src', 'https://example.com/photo2.jpg');
    });

    it('should navigate previous on ArrowLeft key', async () => {
      render(<ImageViewer {...defaultProps} initialIndex={1} />);
      
      await fireEvent.keyDown(window, { key: 'ArrowLeft' });
      
      const image = screen.getByAltText('Image 1 of 3');
      expect(image).toHaveAttribute('src', 'https://example.com/photo1.jpg');
    });

    it('should not handle keyboard events when closed', async () => {
      render(<ImageViewer {...defaultProps} isOpen={false} />);
      
      await fireEvent.keyDown(window, { key: 'Escape' });
      
      expect(mockOnClose).not.toHaveBeenCalled();
    });
  });

  describe('Close Functionality', () => {
    it('should call onClose when close button clicked', async () => {
      render(<ImageViewer {...defaultProps} />);
      
      const closeButton = screen.getByLabelText('Close image viewer');
      await fireEvent.click(closeButton);
      
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('Index Management', () => {
    it('should update selected index when initialIndex changes', () => {
      const { rerender } = render(<ImageViewer {...defaultProps} initialIndex={0} />);
      
      expect(screen.getByAltText('Image 1 of 3')).toBeInTheDocument();
      
      rerender(<ImageViewer {...defaultProps} initialIndex={2} />);
      
      expect(screen.getByAltText('Image 3 of 3')).toBeInTheDocument();
    });

    it('should update selected index when initialIndex changes', () => {
      const { rerender } = render(<ImageViewer {...defaultProps} initialIndex={0} />);
      
      expect(screen.getByAltText('Image 1 of 3')).toBeInTheDocument();
      
      rerender(<ImageViewer {...defaultProps} initialIndex={2} />);
      
      expect(screen.getByAltText('Image 3 of 3')).toBeInTheDocument();
    });
  });

  describe('Photo Data Handling', () => {
    it('should handle photos without id', () => {
      const photosWithoutId = [
        { url: 'https://example.com/photo1.jpg' },
        { url: 'https://example.com/photo2.jpg' },
      ];
      
      render(<ImageViewer {...defaultProps} photos={photosWithoutId} />);
      
      expect(screen.getByAltText('Image 1 of 2')).toHaveAttribute('src', 'https://example.com/photo1.jpg');
    });

    it('should handle missing image URL gracefully', () => {
      const photosWithEmptyUrl = [
        { id: 1, url: '' },
      ];
      
      render(<ImageViewer {...defaultProps} photos={photosWithEmptyUrl} />);
      
      const image = screen.getByAltText('Image 1 of 1');
      expect(image).toBeInTheDocument();
      // When URL is empty, React doesn't set the src attribute
      expect(image).not.toHaveAttribute('src');
    });
  });

  describe('Styling and Layout', () => {
    it('should have proper backdrop styling', () => {
      render(<ImageViewer {...defaultProps} />);
      
      const backdrop = screen.getByAltText('Image 1 of 3').closest('.fixed');
      expect(backdrop).toHaveClass('fixed', 'inset-0', 'z-[9999]', 'bg-black/90', 'backdrop-blur-sm');
    });

    it('should have proper image styling', () => {
      render(<ImageViewer {...defaultProps} />);
      
      const image = screen.getByAltText('Image 1 of 3');
      expect(image).toHaveClass('max-w-full', 'max-h-full', 'object-contain', 'rounded-lg', 'shadow-2xl', 'select-none');
    });

    it('should have proper button styling', () => {
      render(<ImageViewer {...defaultProps} />);
      
      const closeButton = screen.getByLabelText('Close image viewer');
      expect(closeButton).toHaveClass('bg-black/70', 'hover:bg-black/90', 'rounded-full', 'text-white');
    });
  });

  describe('Accessibility', () => {
    it('should have proper alt text for main image', () => {
      render(<ImageViewer {...defaultProps} />);
      
      expect(screen.getByAltText('Image 1 of 3')).toBeInTheDocument();
    });

    it('should have proper alt text for thumbnails', () => {
      render(<ImageViewer {...defaultProps} />);
      
      expect(screen.getByAltText('Thumbnail 1')).toBeInTheDocument();
      expect(screen.getByAltText('Thumbnail 2')).toBeInTheDocument();
      expect(screen.getByAltText('Thumbnail 3')).toBeInTheDocument();
    });

    it('should have proper aria labels for buttons', () => {
      render(<ImageViewer {...defaultProps} />);
      
      expect(screen.getByLabelText('Close image viewer')).toBeInTheDocument();
      expect(screen.getByLabelText('Previous image')).toBeInTheDocument();
      expect(screen.getByLabelText('Next image')).toBeInTheDocument();
    });

    it('should have proper button types', () => {
      render(<ImageViewer {...defaultProps} />);
      
      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).toHaveAttribute('type', 'button');
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle very large photo arrays', () => {
      const manyPhotos = Array.from({ length: 100 }, (_, i) => ({
        id: i + 1,
        url: `https://example.com/photo${i + 1}.jpg`,
      }));
      
      render(<ImageViewer {...defaultProps} photos={manyPhotos} />);
      
      expect(screen.getByAltText('Image 1 of 100')).toBeInTheDocument();
      expect(screen.getAllByLabelText(/View image \d+/)).toHaveLength(100);
    });

    it('should handle navigation at boundaries correctly', async () => {
      render(<ImageViewer {...defaultProps} initialIndex={0} />);
      
      // Go previous from first (should wrap to last)
      const prevButton = screen.getByLabelText('Previous image');
      await fireEvent.click(prevButton);
      
      expect(screen.getByAltText('Image 3 of 3')).toBeInTheDocument();
      
      // Go next from last (should wrap to first)
      const nextButton = screen.getByLabelText('Next image');
      await fireEvent.click(nextButton);
      
      expect(screen.getByAltText('Image 1 of 3')).toBeInTheDocument();
    });
  });
});