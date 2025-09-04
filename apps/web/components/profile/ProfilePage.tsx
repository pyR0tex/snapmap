import { useAuth } from '@/hooks/useAuth';
import { Button } from '@heroui/button';
import React from 'react';

const ProfilePage = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div>
      <div>Welcome, {user.profile.name}</div>
      <div>You are logged in as: {user.profile.email}</div>
    </div>
  );
};

export default ProfilePage;
