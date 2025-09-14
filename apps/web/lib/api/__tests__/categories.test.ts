import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getAllCategories } from '../categories';
import { createMockCategory } from '../../../test/factories';

// Mock the supabase client
vi.mock('../../supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      order: vi.fn(),
    })),
  },
}));

describe('Categories API', () => {
  const mockCategories = [
    createMockCategory({ id: 1, name: 'Restaurant' }),
    createMockCategory({ id: 2, name: 'Entertainment' }),
    createMockCategory({ id: 3, name: 'Shopping' }),
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAllCategories', () => {
    it('should fetch all categories successfully', async () => {
      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({
            data: mockCategories,
            error: null,
          }),
        }),
      } as any);

      const result = await getAllCategories();

      expect(result).toEqual(mockCategories);
      expect(supabase.from).toHaveBeenCalledWith('categories');
    });

    it('should order categories by name in ascending order', async () => {
      const { supabase } = await import('../../supabase');
      
      let capturedOrderField: string | undefined;
      let capturedOrderOptions: any;

      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          order: vi.fn().mockImplementation((field: string, options: any) => {
            capturedOrderField = field;
            capturedOrderOptions = options;
            return Promise.resolve({
              data: mockCategories,
              error: null,
            });
          }),
        }),
      } as any);

      await getAllCategories();

      expect(capturedOrderField).toBe('name');
      expect(capturedOrderOptions).toEqual({ ascending: true });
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

      await expect(getAllCategories()).rejects.toThrow('Database connection failed');
    });

    it('should return empty array when no categories exist', async () => {
      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({
            data: [],
            error: null,
          }),
        }),
      } as any);

      const result = await getAllCategories();

      expect(result).toEqual([]);
    });

    it('should return empty array when data is null', async () => {
      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        }),
      } as any);

      const result = await getAllCategories();

      expect(result).toEqual([]);
    });

    it('should select all fields from categories table', async () => {
      const { supabase } = await import('../../supabase');
      
      let capturedSelectField: string | undefined;

      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockImplementation((field: string) => {
          capturedSelectField = field;
          return {
            order: vi.fn().mockResolvedValue({
              data: mockCategories,
              error: null,
            }),
          };
        }),
      } as any);

      await getAllCategories();

      expect(capturedSelectField).toBe('*');
    });

    it('should handle network errors gracefully', async () => {
      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          order: vi.fn().mockRejectedValue(new Error('Network error')),
        }),
      } as any);

      await expect(getAllCategories()).rejects.toThrow('Network error');
    });

    it('should return categories with correct structure', async () => {
      const expectedCategory = createMockCategory({
        id: 1,
        name: 'Restaurant',
      });

      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({
            data: [expectedCategory],
            error: null,
          }),
        }),
      } as any);

      const result = await getAllCategories();

      expect(result).toHaveLength(1);
      expect(result[0]).toHaveProperty('id');
      expect(result[0]).toHaveProperty('name');
      expect(result[0]).toHaveProperty('description');
      expect(result[0]).toHaveProperty('icon');
      expect(result[0]).toHaveProperty('color');
      expect(result[0]).toHaveProperty('created_at');
      expect(result[0]).toHaveProperty('updated_at');
    });
  });
});