'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState } from 'react';
import { getAllPosts, getPostsByUserId, getPostsByPoiId, createPost } from '../lib/api/posts';
import type { Post, PostUpdate, PostWithPhotos, CreatePostData } from '../types';

interface PostsQuery {
  userId?: string;
  poiId?: number;
}

interface PostsResult {
  posts: PostWithPhotos[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
  createPost: (
    data: CreatePostData,
    userId: string,
  ) => Promise<{ post: Post | null; error: string | null }>;
}

export const usePosts = (query: PostsQuery = {}): PostsResult => {
  const [posts, setPosts] = useState<PostWithPhotos[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);

      let data: PostWithPhotos[];

      if (query.userId) {
        data = await getPostsByUserId(query.userId);
      } else if (query.poiId) {
        data = await getPostsByPoiId(query.poiId);
      } else {
        data = await getAllPosts();
      }

      setPosts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch posts');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (
    data: CreatePostData,
    userId: string,
  ): Promise<{ post: Post | null; error: string | null }> => {
    try {
      setError(null);
      const result = await createPost(data, userId);

      if (result.error) {
        setError(result.error);
        return result;
      }

      if (result.post) {
        // Only add to local state if it matches current query
        const shouldAddToLocal =
          (!query.userId && !query.poiId) || // all posts
          (query.userId && result.post.user_id === userId) || // user posts
          (query.poiId && result.post.poi_id === data.poi_id); // poi posts

        if (shouldAddToLocal) {
          setPosts((prevPosts) => [result.post!, ...prevPosts]);
        }
      }

      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create post';
      setError(errorMessage);
      return { post: null, error: errorMessage };
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [query.userId, query.poiId]);

  return {
    posts,
    loading,
    error,
    refetch: fetchPosts,
    createPost: handleCreatePost,
  };
};

const PostsContext = createContext<PostsResult | undefined>(undefined);

interface PostsProviderProps {
  children: ReactNode;
  query?: PostsQuery;
}

export const PostsProvider = ({ children, query = {} }: PostsProviderProps) => {
  const postsResult = usePosts(query);

  return <PostsContext.Provider value={postsResult}>{children}</PostsContext.Provider>;
};

export const usePostsContext = () => {
  const context = useContext(PostsContext);
  if (context === undefined) {
    throw new Error('usePostsContext must be used within a PostsProvider');
  }
  return context;
};
