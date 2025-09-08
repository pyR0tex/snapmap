'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState } from 'react';
import {
  getAllPosts,
  getPostsByUserId,
  getPostsByPoiId,
  createPost,
  updatePost,
  deletePost,
} from '../lib/api/posts';
import type { Post, PostInsert, PostUpdate } from '../lib/api/posts';

interface PostsQuery {
  userId?: string;
  poiId?: number;
}

interface PostsResult {
  posts: Post[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
  createPost: (post: PostInsert) => Promise<Post>;
  updatePost: (id: number, updates: PostUpdate) => Promise<Post>;
  deletePost: (id: number) => Promise<void>;
}

export const usePosts = (query: PostsQuery = {}): PostsResult => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);

      let data: Post[];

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

  const handleCreatePost = async (post: PostInsert): Promise<Post> => {
    try {
      setError(null);
      const newPost = await createPost(post);

      // Only add to local state if it matches current query
      const shouldAddToLocal =
        (!query.userId && !query.poiId) || // all posts
        (query.userId && post.user_id === query.userId) || // user posts
        (query.poiId && post.poi_id === query.poiId); // poi posts

      if (shouldAddToLocal) {
        setPosts((prevPosts) => [newPost, ...prevPosts]);
      }

      return newPost;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create post';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const handleUpdatePost = async (id: number, updates: PostUpdate): Promise<Post> => {
    try {
      setError(null);
      const updatedPost = await updatePost(id, updates);
      setPosts((prevPosts) => prevPosts.map((post) => (post.id === id ? updatedPost : post)));
      return updatedPost;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update post';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const handleDeletePost = async (id: number): Promise<void> => {
    try {
      setError(null);
      await deletePost(id);
      setPosts((prevPosts) => prevPosts.filter((post) => post.id !== id));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete post';
      setError(errorMessage);
      throw new Error(errorMessage);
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
    updatePost: handleUpdatePost,
    deletePost: handleDeletePost,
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
