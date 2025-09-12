'use client';

import { useState, useEffect } from 'react';
import { Card, CardBody } from '@heroui/card';
import { Button } from '@heroui/button';
import { MapPin, Camera } from 'lucide-react';
import { UserAvatar } from '../common/UserAvatar';
import { useAuth } from '../../hooks/useAuth';
import { getPostsByPoiId } from '../../lib/api/posts';
import type { PostWithPhotos } from '../../types';
import type { POI } from '../../hooks/usePOIs';

interface POIPopupProps {
  poi: POI | null;
  isOpen: boolean;
  onClose: () => void;
  onCreatePost?: (poiId: number) => void;
  onCenterToLocation?: (lat: number, lng: number) => void;
  onSignUp?: () => void;
}

export const POIPopup = ({ poi, isOpen, onClose, onCreatePost, onCenterToLocation, onSignUp }: POIPopupProps) => {
  const [posts, setPosts] = useState<PostWithPhotos[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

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

  const handleCreatePost = () => {
    if (poi && onCreatePost) {
      onCreatePost(poi.id);
    }
  };

  const handleCenterToLocation = () => {
    if (poi && onCenterToLocation) {
      // Extract coordinates from the POI
      let lat: number, lng: number;
      
      if (typeof poi.lat === 'number' && typeof poi.lng === 'number') {
        lat = poi.lat;
        lng = poi.lng;
      } else if (typeof poi.coordinates === 'string') {
        // Parse WKT format: POINT(lng lat)
        const match = /POINT\(\s*([-\d.]+)\s+([-\d.]+)\s*\)/.exec(poi.coordinates);
        if (match) {
          lng = Number(match[1]);
          lat = Number(match[2]);
        } else {
          return; // Skip if coordinates can't be parsed
        }
      } else {
        return; // Skip if no valid coordinates
      }

      onCenterToLocation(lat, lng);
    }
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
            <div className="flex items-center gap-2 ml-4">
              {/* Center to Location Button */}
              {onCenterToLocation && (
                <button
                  onClick={handleCenterToLocation}
                  className="p-2 text-foreground/60 hover:text-foreground hover:bg-content2 rounded-lg transition-colors"
                  title="Center map on this location"
                >
                  <MapPin className="w-4 h-4" />
                </button>
              )}
              
              {/* Upload Post Button - Only show for authenticated users */}
              {user && onCreatePost && (
                <button
                  onClick={handleCreatePost}
                  className="p-2 text-foreground/60 hover:text-foreground hover:bg-content2 rounded-lg transition-colors"
                  title="Create a post at this location"
                >
                  <Camera className="w-4 h-4" />
                </button>
              )}
              
              {/* Close Button */}
              <button
                onClick={handleClose}
                className="p-1 text-foreground/60 hover:text-foreground text-xl font-semibold"
              >
                ×
              </button>
            </div>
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
                <div className="space-y-4">
                  <div className="text-4xl">📍</div>
                  <p className="text-foreground/70">
                    There doesn't seem to be any posts at this location...
                  </p>
                  {user ? (
                    <>
                      <p className="text-foreground font-medium">
                        Be the first one to share!
                      </p>
                      {onCreatePost && (
                        <Button
                          color="primary"
                          variant="flat"
                          startContent={<Camera className="w-4 h-4" />}
                          onPress={handleCreatePost}
                          className="mt-4"
                        >
                          Create First Post
                        </Button>
                      )}
                    </>
                  ) : (
                    <>
                      <p className="text-foreground font-medium">
                        Sign up and be the first one to share!
                      </p>
                      {onSignUp && (
                        <Button
                          color="primary"
                          variant="flat"
                          onPress={onSignUp}
                          className="mt-4"
                        >
                          Sign Up
                        </Button>
                      )}
                    </>
                  )}
                </div>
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
