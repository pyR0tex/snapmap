import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '../../../test/utils';
import { POIPopup } from '../POIPopup';
import { createMockPOI, createMockPost, createMockCategory } from '../../../test/factories';
import * as postsApi from '../../../lib/api/posts';

// Mock the hooks
const mockUseAuth = vi.fn();
const mockUseCategories = vi.fn();

vi.mock('../../../hooks/useAuth', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('../../../hooks/useCategories', () => ({
  useCategories: () => mockUseCategories(),
}));

// Mock the posts API
vi.mock('../../../lib/api/posts', () => ({
  getPostsByPoiId: vi.fn(),
}));

// Mock UserAvatar and ImageViewer components
vi.mock('../../common/UserAvatar', () => ({
  UserAvatar: ({ name, showName }: { name?: string; showName?: boolean }) => (
    <div data-testid="user-avatar">
      {showName && name && <span>{name}</span>}
    </div>
  ),
}));

vi.mock('../../common/ImageViewer', () => ({
  ImageViewer: ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) =>
    isOpen ? (
      <div data-testid="image-viewer">
        <button onClick={onClose}>Close Image Viewer</button>
      </div>
    ) : null,
}));

describe('POIPopup', () => {
  const mockPOI = createMockPOI({
    id: 1,
    title: 'Test Coffee Shop',
    description: 'A great place for coffee',
    category_id: 1,
    lat: 37.7749,
    lng: -122.4194,
  });

  const mockPost = createMockPost({
    id: 1,
    description: 'Great coffee here!',
    photos: [
      { id: 1, url: 'https://example.com/photo1.jpg', post_id: 1, upload_by: 'test-user-id', index: 0, created_at: '2024-01-01T00:00:00Z' },
      { id: 2, url: 'https://example.com/photo2.jpg', post_id: 1, upload_by: 'test-user-id', index: 1, created_at: '2024-01-01T00:00:00Z' },
    ],
    users: {
      id: 'test-user-id',
      name: 'John Doe',
      profile_picture: null,
    },
  });

  const mockPosts = [mockPost];
  const mockCategory = createMockCategory({ id: 1, name: 'Coffee Shop' });

  const defaultProps = {
    poi: mockPOI,
    isOpen: true,
    onClose: vi.fn(),
    onCreatePost: vi.fn(),
    onCenterToLocation: vi.fn(),
    onSignUp: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAuth.mockReturnValue({
      user: { id: 'user1', name: 'Test User' },
      loading: false,
    });
    mockUseCategories.mockReturnValue({
      categories: [mockCategory],
    });

    vi.mocked(postsApi.getPostsByPoiId).mockResolvedValue(mockPosts);
  });

  describe('Rendering', () => {
    it('should not render when poi is null', () => {
      render(<POIPopup {...defaultProps} poi={null} />);
      
      expect(screen.queryByText('Test Coffee Shop')).not.toBeInTheDocument();
    });

    it('should not render when isOpen is false', () => {
      render(<POIPopup {...defaultProps} isOpen={false} />);
      
      expect(screen.queryByText('Test Coffee Shop')).not.toBeInTheDocument();
    });

    it('should render POI information when open', async () => {
      await act(async () => {
        render(<POIPopup {...defaultProps} />);
      });
      
      expect(screen.getByText('Test Coffee Shop')).toBeInTheDocument();
      expect(screen.getByText('A great place for coffee')).toBeInTheDocument();
    });

    it('should display category chip when category is available', async () => {
      await act(async () => {
        render(<POIPopup {...defaultProps} />);
      });
      
      expect(screen.getByText('Coffee Shop')).toBeInTheDocument();
    });

    it('should not display category chip when category is not found', async () => {
      mockUseCategories.mockReturnValue({
        categories: [],
      });

      await act(async () => {
        render(<POIPopup {...defaultProps} />);
      });
      
      expect(screen.queryByText('Coffee Shop')).not.toBeInTheDocument();
    });
  });

  describe('Posts Loading', () => {
    it('should display loading state initially', async () => {
      vi.mocked(postsApi.getPostsByPoiId).mockImplementation(
        () => new Promise(() => {}) // Never resolves
      );

      await act(async () => {
        render(<POIPopup {...defaultProps} />);
      });
      
      await waitFor(() => {
        expect(screen.getByText('Loading photos...')).toBeInTheDocument();
      });
    });

    it('should fetch posts when popup opens', async () => {
      await act(async () => {
        render(<POIPopup {...defaultProps} />);
      });
      
      await waitFor(() => {
        expect(postsApi.getPostsByPoiId).toHaveBeenCalledWith(1);
      });
    });
  });

  describe('Posts Display', () => {
    it('should display posts with photos', async () => {
      await act(async () => {
        render(<POIPopup {...defaultProps} />);
      });
      
      await waitFor(() => {
        expect(screen.getByText('Great coffee here!')).toBeInTheDocument();
        expect(screen.getByTestId('user-avatar')).toBeInTheDocument();
      });
    });

    it('should display post statistics', async () => {
      await act(async () => {
        render(<POIPopup {...defaultProps} />);
      });
      
      await waitFor(() => {
        expect(screen.getByText('1 post')).toBeInTheDocument();
        expect(screen.getByText('2 photos total')).toBeInTheDocument();
      });
    });
  });
});