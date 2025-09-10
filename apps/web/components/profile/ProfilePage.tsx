import { useAuth } from '@/hooks/useAuth';
import { usePosts } from '@/hooks/usePosts';
import type { PostWithPhotos } from '@/types';
import { Button } from '@heroui/button';
import { Card, CardBody } from '@heroui/card';
import { Avatar } from '@heroui/avatar';
import { Divider } from '@heroui/divider';
import { useDisclosure } from '@heroui/modal';
import { UpdateProfilePictureModal } from './UpdateProfilePictureModal';
import { PostUpload } from './PostUpload';
import React, { useState } from 'react';

const ProfilePage = () => {
  const { user } = useAuth();
  const { posts, loading, refetch } = usePosts({ userId: user?.id });
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState<Record<number, number>>({});
  const {
    isOpen: isProfileUploadOpen,
    onOpen: onProfileUploadOpen,
    onOpenChange: onProfileUploadOpenChange,
  } = useDisclosure();
  const {
    isOpen: isPostUploadOpen,
    onOpen: onPostUploadOpen,
    onOpenChange: onPostUploadOpenChange,
  } = useDisclosure();

  if (!user) return null;

  const getCurrentPhotoIndex = (postId: number) => currentPhotoIndex[postId] || 0;

  // sort photos by their index
  const getSortedPhotos = (photos: PostWithPhotos['photos']) => {
    return [...photos].sort((a, b) => (a.index || 0) - (b.index || 0));
  };

  const navigatePhoto = (postId: number, direction: 'prev' | 'next', totalPhotos: number) => {
    const current = getCurrentPhotoIndex(postId);
    let newIndex;

    if (direction === 'next') {
      newIndex = (current + 1) % totalPhotos;
    } else {
      newIndex = current === 0 ? totalPhotos - 1 : current - 1;
    }

    setCurrentPhotoIndex((prev) => ({
      ...prev,
      [postId]: newIndex,
    }));
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Profile Header */}
      <Card className="p-6">
        <CardBody>
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <div className="relative">
              <Avatar
                src={user.profile.profile_picture || ''}
                alt={user.profile.name || 'User Name'}
                className="w-32 h-32 text-large"
              />
              <Button
                isIconOnly
                size="sm"
                variant="solid"
                className="absolute bottom-0 right-0 w-8 h-8 min-w-8 bg-gray-500 text-white rounded-full"
                onPress={onProfileUploadOpen}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12 20h9"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="m16.5 3.5 4 4L7 21l-4 1 1-4L16.5 3.5z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Button>
            </div>

            <div className="flex-1 text-center md:text-left space-y-4">
              <div>
                <h1 className="text-3xl font-bold text-white">
                  {user.profile.name || 'User Name'}
                </h1>
                <p className="text-lg text-white mt-1">{user.profile.email}</p>
              </div>

              {user.profile.profile_description && (
                <p className="text-white leading-relaxed">{user.profile.profile_description}</p>
              )}
            </div>
          </div>
        </CardBody>
      </Card>

      <Divider />

      {/* Posts Section */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-white">My Posts</h2>
            <span className="bg-gray-100 text-gray-900 px-3 py-1 rounded-full text-sm font-medium">
              {posts.length}
            </span>
          </div>
          <Button onPress={onPostUploadOpen} color="primary" className="bg-blue-500 rounded-full">
            Create Post
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : posts.length === 0 ? (
          <Card>
            <CardBody className="text-center py-12">
              <p className="text-white text-lg mb-4">No posts yet</p>
              <p className="text-white">Share your first moment to get started!</p>
            </CardBody>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <Card key={post.id} className="hover:shadow-lg transition-shadow relative">
                <CardBody className="p-4">
                  <div className="space-y-3">
                    {/* Post photo */}
                    <div className="aspect-square rounded-lg overflow-hidden relative group">
                      {post.photos && post.photos.length > 0 ? (
                        <>
                          {(() => {
                            const sortedPhotos = getSortedPhotos(post.photos);
                            return (
                              <>
                                <img
                                  src={sortedPhotos[getCurrentPhotoIndex(post.id)]?.url || ''}
                                  alt="Post photo"
                                  className="w-full h-full object-cover"
                                />

                                {/* Navigation arrows - only show if more than 1 photo */}
                                {sortedPhotos.length > 1 && (
                                  <>
                                    {/* Previous arrow */}
                                    <button
                                      style={{ cursor: 'pointer', opacity: '0.3' }}
                                      onClick={() =>
                                        navigatePhoto(post.id, 'prev', sortedPhotos.length)
                                      }
                                      className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white rounded-full w-8 h-8 flex items-center justify-center group-hover:opacity-100 transition-opacity"
                                    >
                                      ←
                                    </button>

                                    {/* Next arrow */}
                                    <button
                                      style={{ cursor: 'pointer', opacity: '0.3' }}
                                      onClick={() =>
                                        navigatePhoto(post.id, 'next', sortedPhotos.length)
                                      }
                                      className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white rounded-full w-8 h-8 flex items-center justify-center group-hover:opacity-100 transition-opacity"
                                    >
                                      →
                                    </button>

                                    {/* Photo counter */}
                                    <div
                                      style={{ opacity: '0.3' }}
                                      className="absolute bottom-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded-full group-hover:opacity-100 transition-opacity"
                                    >
                                      {getCurrentPhotoIndex(post.id) + 1} / {sortedPhotos.length}
                                    </div>
                                  </>
                                )}
                              </>
                            );
                          })()}
                        </>
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                          <div className="text-4xl">📸</div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      {/* POI Title */}
                      {post.point_of_interests && (
                        <p className="text-white font-medium text-sm">
                          📍 {post.point_of_interests.title}
                        </p>
                      )}

                      {/* Description */}
                      {post.description && (
                        <p className="text-white text-sm line-clamp-3">{post.description}</p>
                      )}
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Profile Picture Update Modal */}
      <UpdateProfilePictureModal
        isOpen={isProfileUploadOpen}
        onOpenChange={onProfileUploadOpenChange}
        user={user}
      />

      {/* Post Upload (handles both Post and POI creation) */}
      <PostUpload
        isOpen={isPostUploadOpen}
        onOpenChange={onPostUploadOpenChange}
        onPostCreated={refetch}
      />
    </div>
  );
};

export default ProfilePage;
