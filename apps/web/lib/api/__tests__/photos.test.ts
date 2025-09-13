import { describe, it, expect, vi, beforeEach } from 'vitest';
import { uploadProfilePhoto } from '../photos';

// Mock the supabase client
vi.mock('../../supabase', () => ({
  supabase: {
    storage: {
      from: vi.fn(() => ({
        upload: vi.fn(),
        getPublicUrl: vi.fn(),
      })),
    },
  },
}));

describe('Photos API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('uploadProfilePhoto', () => {
    it('should upload profile photo successfully', async () => {
      const file = new File(['test image content'], 'profile.jpg', { type: 'image/jpeg' });
      const userId = 'test-user-id';
      const { supabase } = await import('../../supabase');

      // Mock successful upload
      vi.mocked(supabase.storage.from).mockReturnValue({
        upload: vi.fn().mockResolvedValue({
          data: { path: 'profiles/test-user-id-123456789.jpg' },
          error: null,
        }),
        getPublicUrl: vi.fn().mockReturnValue({
          data: { publicUrl: 'https://example.com/profiles/test-user-id-123456789.jpg' },
        }),
      } as any);

      const result = await uploadProfilePhoto(file, userId);

      expect(result.url).toBe('https://example.com/profiles/test-user-id-123456789.jpg');
      expect(result.error).toBeNull();
      expect(supabase.storage.from).toHaveBeenCalledWith('photos');
    });

    it('should handle upload errors', async () => {
      const file = new File(['test image content'], 'profile.jpg', { type: 'image/jpeg' });
      const userId = 'test-user-id';
      const { supabase } = await import('../../supabase');

      // Mock upload failure
      vi.mocked(supabase.storage.from).mockReturnValue({
        upload: vi.fn().mockResolvedValue({
          data: null,
          error: { message: 'File upload failed' },
        }),
      } as any);

      const result = await uploadProfilePhoto(file, userId);

      expect(result.url).toBeNull();
      expect(result.error).toBe('File upload failed');
    });

    it('should handle exceptions during upload', async () => {
      const file = new File(['test image content'], 'profile.jpg', { type: 'image/jpeg' });
      const userId = 'test-user-id';
      const { supabase } = await import('../../supabase');

      // Mock exception being thrown
      vi.mocked(supabase.storage.from).mockReturnValue({
        upload: vi.fn().mockRejectedValue(new Error('Network error')),
      } as any);

      const result = await uploadProfilePhoto(file, userId);

      expect(result.url).toBeNull();
      expect(result.error).toBe('An unexpected error occurred during photo upload');
    });

    it('should generate unique file names with timestamp', async () => {
      const file = new File(['test image content'], 'profile.png', { type: 'image/png' });
      const userId = 'test-user-id';
      const { supabase } = await import('../../supabase');

      // Mock Date.now to have predictable timestamps
      const mockTimestamp = 1234567890;
      vi.spyOn(Date, 'now').mockReturnValue(mockTimestamp);

      let capturedFilePath: string | undefined;
      vi.mocked(supabase.storage.from).mockReturnValue({
        upload: vi.fn().mockImplementation((filePath: string) => {
          capturedFilePath = filePath;
          return Promise.resolve({
            data: { path: filePath },
            error: null,
          });
        }),
        getPublicUrl: vi.fn().mockReturnValue({
          data: { publicUrl: `https://example.com/${capturedFilePath}` },
        }),
      } as any);

      await uploadProfilePhoto(file, userId);

      expect(capturedFilePath).toBe(`profiles/${userId}-${mockTimestamp}.png`);
      
      // Restore Date.now
      vi.restoreAllMocks();
    });

    it('should handle different file types correctly', async () => {
      const testCases = [
        { filename: 'test.jpg', type: 'image/jpeg', expectedExt: 'jpg' },
        { filename: 'test.png', type: 'image/png', expectedExt: 'png' },
        { filename: 'test.gif', type: 'image/gif', expectedExt: 'gif' },
        { filename: 'test.webp', type: 'image/webp', expectedExt: 'webp' },
      ];

      for (const testCase of testCases) {
        const file = new File(['test'], testCase.filename, { type: testCase.type });
        const userId = 'test-user-id';
        const { supabase } = await import('../../supabase');

        let capturedFilePath: string | undefined;
        vi.mocked(supabase.storage.from).mockReturnValue({
          upload: vi.fn().mockImplementation((filePath: string) => {
            capturedFilePath = filePath;
            return Promise.resolve({
              data: { path: filePath },
              error: null,
            });
          }),
          getPublicUrl: vi.fn().mockReturnValue({
            data: { publicUrl: `https://example.com/${capturedFilePath}` },
          }),
        } as any);

        await uploadProfilePhoto(file, userId);

        expect(capturedFilePath).toMatch(new RegExp(`\\.${testCase.expectedExt}$`));
        
        vi.clearAllMocks();
      }
    });

    it('should use correct storage bucket and path structure', async () => {
      const file = new File(['test'], 'profile.jpg', { type: 'image/jpeg' });
      const userId = 'test-user-id';
      const { supabase } = await import('../../supabase');

      let capturedBucket: string | undefined;
      let capturedFilePath: string | undefined;

      vi.mocked(supabase.storage.from).mockImplementation((bucket: string) => {
        capturedBucket = bucket;
        return {
          upload: vi.fn().mockImplementation((filePath: string) => {
            capturedFilePath = filePath;
            return Promise.resolve({
              data: { path: filePath },
              error: null,
            });
          }),
          getPublicUrl: vi.fn().mockReturnValue({
            data: { publicUrl: `https://example.com/${capturedFilePath}` },
          }),
        } as any;
      });

      await uploadProfilePhoto(file, userId);

      expect(capturedBucket).toBe('photos');
      expect(capturedFilePath).toMatch(/^profiles\//);
      expect(capturedFilePath).toContain(userId);
    });

    it('should set correct upload options', async () => {
      const file = new File(['test'], 'profile.jpg', { type: 'image/jpeg' });
      const userId = 'test-user-id';
      const { supabase } = await import('../../supabase');

      let capturedOptions: any;
      vi.mocked(supabase.storage.from).mockReturnValue({
        upload: vi.fn().mockImplementation((filePath: string, fileData: File, options: any) => {
          capturedOptions = options;
          return Promise.resolve({
            data: { path: filePath },
            error: null,
          });
        }),
        getPublicUrl: vi.fn().mockReturnValue({
          data: { publicUrl: 'https://example.com/test.jpg' },
        }),
      } as any);

      await uploadProfilePhoto(file, userId);

      expect(capturedOptions).toEqual({
        cacheControl: '3600',
        upsert: false,
      });
    });
  });
});