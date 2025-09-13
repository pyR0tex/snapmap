'use client';

import React from 'react';
import { Avatar } from '@heroui/avatar';

interface UserAvatarProps {
  name?: string | null;
  profilePicture?: string | null;
  size?: 'sm' | 'md' | 'lg';
  showName?: boolean;
}

export const UserAvatar = ({
  name,
  profilePicture,
  size = 'sm',
  showName = true,
}: UserAvatarProps) => {
  const displayName = name?.trim() || 'Unknown User';
  const initials = displayName
    .split(' ')
    .filter(word => word.length > 0)  // Filter out empty strings from multiple spaces
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex items-center gap-2">
      <Avatar
        src={profilePicture || undefined}
        name={initials}
        size={size}
        className="flex-shrink-0"
      />
      {showName && (
        <span className="text-sm font-medium text-foreground truncate">{displayName}</span>
      )}
    </div>
  );
};
