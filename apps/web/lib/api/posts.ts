import { supabase } from '../supabase';
import type { PostInsert, PhotoInsert, PostWithPhotos, CreatePostData } from '../../types';

export async function getAllPosts(): Promise<PostWithPhotos[]> {
  const { data, error } = await supabase
    .from('posts')
    .select(
      `
      *,
      photos (
        id,
        url,
        index
      ),
      point_of_interests (
        id,
        title
      )
    `,
    )
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data || [];
}

export async function getPostsByUserId(userId: string): Promise<PostWithPhotos[]> {
  const { data, error } = await supabase
    .from('posts')
    .select(
      `
      *,
      photos (
        id,
        url,
        index
      ),
      point_of_interests (
        id,
        title
      )
    `,
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data || [];
}

export async function getPostById(id: number): Promise<PostWithPhotos | null> {
  const { data, error } = await supabase
    .from('posts')
    .select(
      `
      *,
      photos (
        id,
        url,
        index
      ),
      point_of_interests (
        id,
        title
      )
    `,
    )
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    throw new Error(error.message);
  }

  return data;
}

export async function getPostsByPoiId(poiId: number): Promise<PostWithPhotos[]> {
  // First get posts with photos and POI info
  const { data: posts, error: postsError } = await supabase
    .from('posts')
    .select(
      `
      *,
      photos (
        id,
        url,
        index
      ),
      point_of_interests (
        id,
        title
      )
    `,
    )
    .eq('poi_id', poiId)
    .order('created_at', { ascending: false });

  if (postsError) {
    throw new Error(postsError.message);
  }

  if (!posts || posts.length === 0) {
    return [];
  }

  // Get unique user IDs
  const userIds = [...new Set(posts.map((post) => post.user_id))];

  // Fetch user data
  const { data: users, error: usersError } = await supabase
    .from('users')
    .select('id, name, profile_picture')
    .in('id', userIds);

  if (usersError) {
    throw new Error(usersError.message);
  }

  // Create a map of users by ID for quick lookup
  const userMap = new Map(users?.map((user) => [user.id, user]) || []);

  // Combine posts with user data
  const postsWithUsers = posts.map((post) => ({
    ...post,
    users: userMap.get(post.user_id) || null,
  }));

  return postsWithUsers;
}

export async function uploadPostPhoto(
  file: File,
  postId: number,
  index: number,
  userId: string,
): Promise<{ url: string | null; error: string | null }> {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${postId}-${index}-${Date.now()}.${fileExt}`;
    const filePath = `posts/${fileName}`;

    const { data, error } = await supabase.storage.from('photos').upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

    if (error) {
      return { url: null, error: error.message };
    }

    const { data: publicUrlData } = supabase.storage.from('photos').getPublicUrl(data.path);

    const photoInsert: PhotoInsert = {
      url: publicUrlData.publicUrl,
      post_id: postId,
      upload_by: userId,
      index: index,
    };

    const { error: dbError } = await supabase.from('photos').insert(photoInsert);

    if (dbError) {
      return { url: null, error: dbError.message };
    }

    return { url: publicUrlData.publicUrl, error: null };
  } catch (error) {
    return { url: null, error: 'An unexpected error occurred during photo upload' };
  }
}

export async function createPost(
  data: CreatePostData,
  userId: string,
): Promise<{ post: PostWithPhotos | null; error: string | null }> {
  try {
    const postInsert: PostInsert = {
      description: data.description || null,
      poi_id: data.poi_id,
      user_id: userId,
    };

    const { data: post, error: postError } = await supabase
      .from('posts')
      .insert(postInsert)
      .select()
      .single();

    if (postError) {
      return { post: null, error: postError.message };
    }

    if (data.photos.length > 0) {
      const photoUploadPromises = data.photos.map((file, index) =>
        uploadPostPhoto(file, post.id, index, userId),
      );

      const photoResults = await Promise.all(photoUploadPromises);

      const failedUploads = photoResults.filter((result) => result.error);
      if (failedUploads.length > 0) {
        const firstError = failedUploads[0]?.error || 'Unknown error';
        return {
          post: null,
          error: `Failed to upload ${failedUploads.length} photo(s): ${firstError}`,
        };
      }
    }

    // Fetch the complete post with photos and POI data
    const completePost = await getPostById(post.id);

    if (!completePost) {
      return { post: null, error: 'Failed to retrieve created post' };
    }

    return { post: completePost, error: null };
  } catch (error) {
    return {
      post: null,
      error: error instanceof Error ? error.message : 'An unexpected error occurred',
    };
  }
}
