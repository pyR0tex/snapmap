'use client';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useModalRouting } from '@/hooks/useModalRouting';

export function Header() {
  const { user, signOut } = useAuth();
  const { openLogin, openSignup, openUpload } = useModalRouting();

  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-bold">📸 SnapMap</h1>
          <p className="text-sm text-gray-600">Discover photogenic spots</p>
        </div>

        <div className="flex items-center space-x-2">
          {user ? (
            <>
              <Button onClick={() => openUpload()} className="bg-blue-600 hover:bg-blue-700">
                📸 Upload Photo
              </Button>
              <span className="text-sm text-gray-600">{user.email}</span>
              <Button variant="outline" size="sm" onClick={() => signOut()}>
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => openLogin()}>
                Sign In
              </Button>
              <Button onClick={() => openSignup()} className="bg-blue-600 hover:bg-blue-700">
                Sign Up
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
