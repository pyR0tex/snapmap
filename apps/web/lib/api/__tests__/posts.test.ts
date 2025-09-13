import { describe, it, expect, vi, beforeEach } from 'vitest';
import { 
  getAllPosts, 
  getPostsByUserId, 
  getPostById, 
  getPostsByPoiId, 
  createPost, 
  uploadPostPhoto 
} from '../posts';
import { createMockPost, createMockUser } from '../../../test/factories';
import type { CreatePostData } from '../../../types';

// Mock the supabase client
vi.mock('../../supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      in: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      single: vi.fn(),
    })),
    storage: {
      from: vi.fn(() => ({
        upload: vi.fn(),
        getPublicUrl: vi.fn(),
      })),
    },
  },
}));

describe('Posts API', () => {
  const mockPost = createMockPost();
  const mockUser = createMockUser();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAllPosts', () => {
    it('should fetch all posts successfully', async () => {
      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({
            data: [mockPost],
            error: null,
          }),
        }),
      } as any);

      const result = await getAllPosts();

      expect(result).toEqual([mockPost]);
      expect(supabase.from).toHaveBeenCalledWith('posts');
    });

    it('should handle database errors', async () => {
      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({
            data: null,
            error: { message: 'Database connection failed' },
          }),
        }),
      } as any);

      await expect(getAllPosts()).rejects.toThrow('Database connection failed');
    });

    it('should return empty array when no posts exist', async () => {
      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({
            data: [],
            error: null,
          }),
        }),
      } as any);

      const result = await getAllPosts();

      expect(result).toEqual([]);
    });
  });

  describe('getPostsByUserId', () => {
    it('should fetch posts for specific user', async () => {
      const userId = 'test-user-id';
      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({
              data: [mockPost],
              error: null,
            }),
          }),
        }),
      } as any);

      const result = await getPostsByUserId(userId);

      expect(result).toEqual([mockPost]);
      expect(supabase.from).toHaveBeenCalledWith('posts');
    });

    it('should handle user with no posts', async () => {
      const userId = 'user-with-no-posts';
      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({
              data: [],
              error: null,
            }),
          }),
        }),
      } as any);

      const result = await getPostsByUserId(userId);

      expect(result).toEqual([]);
    });
  });

  describe('getPostById', () => {
    it('should fetch single post by ID', async () => {
      const postId = 1;
      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: mockPost,
              error: null,
            }),
          }),
        }),
      } as any);

      const result = await getPostById(postId);

      expect(result).toEqual(mockPost);
      expect(supabase.from).toHaveBeenCalledWith('posts');
    });

    it('should return null for non-existent post', async () => {
      const postId = 999;
      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: null,
              error: { code: 'PGRST116' }, // Supabase "not found" error code
            }),
          }),
        }),
      } as any);

      const result = await getPostById(postId);

      expect(result).toBeNull();
    });

    it('should throw error for database failures', async () => {
      const postId = 1;
      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: null,
              error: { message: 'Database error', code: 'OTHER_ERROR' },
            }),
          }),
        }),
      } as any);

      await expect(getPostById(postId)).rejects.toThrow('Database error');
    });
  });

  describe('getPostsByPoiId', () => {
    it('should fetch posts for specific POI with user data', async () => {
      const poiId = 1;
      const mockPostsWithUsers = [{ ...mockPost, users: mockUser.profile }];
      const { supabase } = await import('../../supabase');
      
      // Mock posts query
      const mockPostsQuery = {
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({
              data: [mockPost],
              error: null,
            }),
          }),
        }),
      };

      // Mock users query
      const mockUsersQuery = {
        select: vi.fn().mockReturnValue({
          in: vi.fn().mockResolvedValue({
            data: [mockUser.profile],
            error: null,
          }),
        }),
      };

      vi.mocked(supabase.from)
        .mockReturnValueOnce(mockPostsQuery as any)
        .mockReturnValueOnce(mockUsersQuery as any);

      const result = await getPostsByPoiId(poiId);

      expect(result).toHaveLength(1);
      expect(result[0]).toHaveProperty('users');
      expect(supabase.from).toHaveBeenCalledWith('posts');
      expect(supabase.from).toHaveBeenCalledWith('users');
    });

    it('should return empty array for POI with no posts', async () => {
      const poiId = 999;
      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({
              data: [],
              error: null,
            }),
          }),
        }),
      } as any);

      const result = await getPostsByPoiId(poiId);

      expect(result).toEqual([]);
    });
  });

  describe('uploadPostPhoto', () => {
    it('should upload photo and create database record', async () => {
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      const postId = 1;
      const index = 0;
      const userId = 'test-user-id';
      const { supabase } = await import('../../supabase');

      // Mock storage upload
      vi.mocked(supabase.storage.from).mockReturnValue({
        upload: vi.fn().mockResolvedValue({
          data: { path: 'posts/test-photo.jpg' },
          error: null,
        }),
        getPublicUrl: vi.fn().mockReturnValue({
          data: { publicUrl: 'https://example.com/test-photo.jpg' },
        }),
      } as any);

      // Mock database insert
      vi.mocked(supabase.from).mockReturnValue({
        insert: vi.fn().mockResolvedValue({
          error: null,
        }),
      } as any);

      const result = await uploadPostPhoto(file, postId, index, userId);

      expect(result.url).toBe('https://example.com/test-photo.jpg');
      expect(result.error).toBeNull();
      expect(supabase.storage.from).toHaveBeenCalledWith('photos');
      expect(supabase.from).toHaveBeenCalledWith('photos');
    });

    it('should handle storage upload errors', async () => {
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      const { supabase } = await import('../../supabase');

      vi.mocked(supabase.storage.from).mockReturnValue({
        upload: vi.fn().mockResolvedValue({
          data: null,
          error: { message: 'Storage upload failed' },
        }),
      } as any);

      const result = await uploadPostPhoto(file, 1, 0, 'user-id');

      expect(result.url).toBeNull();
      expect(result.error).toBe('Storage upload failed');
    });

    it('should handle database insert errors', async () => {
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      const { supabase } = await import('../../supabase');

      // Mock successful storage upload
      vi.mocked(supabase.storage.from).mockReturnValue({
        upload: vi.fn().mockResolvedValue({
          data: { path: 'posts/test-photo.jpg' },
          error: null,
        }),
        getPublicUrl: vi.fn().mockReturnValue({
          data: { publicUrl: 'https://example.com/test-photo.jpg' },
        }),
      } as any);

      // Mock database insert failure
      vi.mocked(supabase.from).mockReturnValue({
        insert: vi.fn().mockResolvedValue({
          error: { message: 'Database insert failed' },
        }),
      } as any);

      const result = await uploadPostPhoto(file, 1, 0, 'user-id');

      expect(result.url).toBeNull();
      expect(result.error).toBe('Database insert failed');
    });
  });

  describe('createPost', () => {
    it('should create post with photos successfully', async () => {
      const postData: CreatePostData = {
        description: 'Test post',
        poi_id: 1,
        photos: [new File(['test1'], 'test1.jpg')], // Reduce to 1 photo for simplicity
      };
      const userId = 'test-user-id';
      const { supabase } = await import('../../supabase');

      // Mock post creation
      const mockInsertPost = {
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: { id: 1, description: postData.description, poi_id: postData.poi_id },
              error: null,
            }),
          }),
        }),
      };

      // Mock storage and photo operations
      vi.mocked(supabase.storage.from).mockReturnValue({
        upload: vi.fn().mockResolvedValue({
          data: { path: 'posts/test-photo.jpg' },
          error: null,
        }),
        getPublicUrl: vi.fn().mockReturnValue({
          data: { publicUrl: 'https://example.com/test-photo.jpg' },
        }),
      } as any);

      // Mock getPostById for final result
      const mockSelectPost = {
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: mockPost,
              error: null,
            }),
          }),
        }),
      };

      vi.mocked(supabase.from)
        .mockReturnValueOnce(mockInsertPost as any) // Post insert
        .mockReturnValueOnce({ // Photo insert
          insert: vi.fn().mockResolvedValue({ error: null }),
        } as any)
        .mockReturnValue(mockSelectPost as any); // Final select

      const result = await createPost(postData, userId);

      expect(result.error).toBeNull();
      expect(result.post).toEqual(mockPost);
      expect(supabase.from).toHaveBeenCalledWith('posts');
    });

    it('should handle post creation errors', async () => {
      const postData: CreatePostData = {
        description: 'Test post',
        poi_id: 1,
        photos: [],
      };
      const userId = 'test-user-id';
      const { supabase } = await import('../../supabase');

      vi.mocked(supabase.from).mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: null,
              error: { message: 'Post creation failed' },
            }),
          }),
        }),
      } as any);

      const result = await createPost(postData, userId);

      expect(result.post).toBeNull();
      expect(result.error).toBe('Post creation failed');
    });

    it('should handle photo upload failures during post creation', async () => {
      const postData: CreatePostData = {
        description: 'Test post',
        poi_id: 1,
        photos: [new File(['test'], 'test.jpg')],
      };
      const userId = 'test-user-id';
      const { supabase } = await import('../../supabase');

      // Mock successful post creation
      vi.mocked(supabase.from).mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: { id: 1, description: postData.description, poi_id: postData.poi_id },
              error: null,
            }),
          }),
        }),
      } as any);

      // Mock failed photo upload
      vi.mocked(supabase.storage.from).mockReturnValue({
        upload: vi.fn().mockResolvedValue({
          data: null,
          error: { message: 'Photo upload failed' },
        }),
      } as any);

      const result = await createPost(postData, userId);

      expect(result.post).toBeNull();
      expect(result.error).toContain('Failed to upload 1 photo(s)');
    });

    it('should create post without photos', async () => {
      const postData: CreatePostData = {
        description: 'Test post without photos',
        poi_id: 1,
        photos: [],
      };
      const userId = 'test-user-id';
      const { supabase } = await import('../../supabase');

      // Mock post creation
      const mockInsertPost = {
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: { id: 1, description: postData.description, poi_id: postData.poi_id },
              error: null,
            }),
          }),
        }),
      };

      // Mock getPostById for final result
      const mockSelectPost = {
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: mockPost,
              error: null,
            }),
          }),
        }),
      };

      vi.mocked(supabase.from)
        .mockReturnValueOnce(mockInsertPost as any)
        .mockReturnValue(mockSelectPost as any);

      const result = await createPost(postData, userId);

      expect(result.error).toBeNull();
      expect(result.post).toEqual(mockPost);
    });
  });
});