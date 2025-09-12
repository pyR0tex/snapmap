'use client';

import { useState, useEffect } from 'react';
import { Card, CardBody } from '@heroui/card';
import { UserAvatar } from '../common/UserAvatar';
import { getPostsByPoiId } from '../../lib/api/posts';
import type { PostWithPhotos } from '../../types';
import type { POI } from '../../hooks/usePOIs';

interface POIPopupProps {
  poi: POI | null;
  isOpen: boolean;
  onClose: () => void;
}

export const POIPopup = ({ poi, isOpen, onClose }: POIPopupProps) => {
  const [posts, setPosts] = useState<PostWithPhotos[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (poi && isOpen) {
      fetchPosts();
    }
  }, [poi, isOpen]);

  const fetchPosts = async () => {
    if (!poi) return;

    setLoading(true);
    setError(null);
    try {
      const fetchedPosts = await getPostsByPoiId(poi.id);
      setPosts(fetchedPosts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const allPhotos = posts
    .flatMap(
      (post) =>
        post.photos?.map((photo) => ({
          url: photo.url,
          postId: post.id,
          postDescription: post.description,
        })) || [],
    )
    .filter((photo) => photo.url);

  const handleClose = () => {
    setPosts([]);
    setError(null);
    onClose();
  };

  if (!poi || !isOpen) return null;

  return (
    <div
      className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
    >
      <div className="bg-background border border-divider rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden pointer-events-auto relative">
        {/* Header */}
        <div className="px-6 py-4 border-b border-divider">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h2 className="text-xl font-bold text-foreground">{poi.title}</h2>
              {poi.description && (
                <p className="text-sm text-foreground/70 mt-1">{poi.description}</p>
              )}
            </div>
            <button
              onClick={handleClose}
              className="ml-4 text-foreground/60 hover:text-foreground text-xl font-semibold"
            >
              ×
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-4 overflow-y-auto max-h-[70vh]">
          {loading && (
            <div className="flex justify-center items-center py-8">
              <div className="text-foreground/70">Loading photos...</div>
            </div>
          )}

          {error && (
            <Card className="border-danger bg-danger/10">
              <CardBody className="py-3">
                <p className="text-danger text-sm">{error}</p>
              </CardBody>
            </Card>
          )}

          {!loading && !error && allPhotos.length === 0 && (
            <Card className="border-divider bg-content2">
              <CardBody className="py-8 text-center">
                <p className="text-foreground/70">
                  No photos have been shared at this location yet.
                </p>
              </CardBody>
            </Card>
          )}

          {!loading && !error && posts.length > 0 && (
            <div className="space-y-6">
              {/* Posts */}
              {posts.map((post) => {
                const postPhotos = post.photos?.filter((photo) => photo.url) || [];

                if (postPhotos.length === 0) {
                  return (
                    <Card key={post.id} className="border-divider">
                      <CardBody className="py-4">
                        <div className="flex items-center justify-between mb-3">
                          <UserAvatar
                            name={post.users?.name}
                            profilePicture={post.users?.profile_picture}
                            size="sm"
                            showName={true}
                          />
                          <span className="text-xs text-foreground/60">
                            {new Date(post.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        {post.description && (
                          <p className="text-foreground text-sm mb-2">{post.description}</p>
                        )}
                        <p className="text-foreground/60 text-xs">No photos in this post</p>
                      </CardBody>
                    </Card>
                  );
                }

                return (
                  <Card key={post.id} className="border-divider">
                    <CardBody className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <UserAvatar
                          name={post.users?.name}
                          profilePicture={post.users?.profile_picture}
                          size="sm"
                          showName={true}
                        />
                        <span className="text-xs text-foreground/60">
                          {new Date(post.created_at).toLocaleDateString()}
                        </span>
                      </div>

                      {post.description && (
                        <p className="text-foreground text-sm mb-4">{post.description}</p>
                      )}

                      {/* Photos for this post */}
                      {postPhotos.length === 1 ? (
                        <div className="aspect-video bg-content2 rounded-lg overflow-hidden">
                          <img
                            src={postPhotos[0]?.url || ''}
                            alt="Photo from post"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          {postPhotos.map((photo, photoIndex) => (
                            <div
                              key={photo.id || photoIndex}
                              className="aspect-square bg-content2 rounded-lg overflow-hidden"
                            >
                              <img
                                src={photo.url || ''}
                                alt={`Photo ${photoIndex + 1} from post`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="mt-3 text-xs text-foreground/60">
                        {postPhotos.length} photo{postPhotos.length !== 1 ? 's' : ''}
                      </div>
                    </CardBody>
                  </Card>
                );
              })}

              {/* Overall statistics */}
              <div className="flex justify-between items-center text-sm text-foreground/70 pt-2 border-t border-divider">
                <span>
                  {posts.length} post{posts.length !== 1 ? 's' : ''}
                </span>
                <span>
                  {allPhotos.length} photo{allPhotos.length !== 1 ? 's' : ''} total
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
