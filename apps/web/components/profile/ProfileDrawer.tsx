import { useAuth } from '@/hooks/useAuth';
import { Button } from '@heroui/button';
import ProfilePage from './ProfilePage';
import AuthForms from '../auth/AuthForms';

interface ProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileDrawer = ({ isOpen, onClose }: ProfileDrawerProps) => {
  const { user, signOut } = useAuth();

  return (
    <div
      className={`fixed top-0 right-0 h-full w-3/4 z-50 transform transition-transform duration-500 ease-in-out ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      {/* Backdrop */}
      <div className="inset-0 bg-background/50" onClick={onClose} />

      {/* Drawer Content */}
      <div className="bg-background text-foreground h-full w-full overflow-y-auto">
        {/* Content */}
        <div className="flex justify-between">
          <Button onPress={onClose} className="top-4 left-4 bg-blue-500 rounded-full m-5">
            Back
          </Button>
          {user && (
            <Button onPress={signOut} className="top-4 right-4 bg-blue-500 rounded-full m-5">
              Logout
            </Button>
          )}
        </div>
        <div className="p-6">{user ? <ProfilePage /> : <AuthForms />}</div>
      </div>
    </div>
  );
};
