import { Button } from '@heroui/button';
import { Input } from '@heroui/input';
import { Search, User } from 'lucide-react';
import { useState, useEffect } from 'react';
import { UserAvatar } from '../common/UserAvatar';
import { useAuth } from '../../hooks/useAuth';

interface SidebarHeaderProps {
  onProfileClick: () => void;
  onSearch: (searchTerm: string) => void;
  onClearSearch: (clearFn: () => void) => void;
}

export const SidebarHeader = ({ onProfileClick, onSearch, onClearSearch }: SidebarHeaderProps) => {
  const [searchValue, setSearchValue] = useState('');
  const { user } = useAuth();

  // Pass the clear function to parent on mount
  useEffect(() => {
    onClearSearch(() => setSearchValue(''));
  }, [onClearSearch]);

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchValue.trim()) {
      onSearch(searchValue.trim());
    }
  };

  return (
    <div className="p-4 border-b border-divider">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">Snapmap</h1>
        {user ? (
          <div
            onClick={onProfileClick}
            className="cursor-pointer hover:opacity-80 transition-opacity"
          >
            <UserAvatar
              name={user.profile.name}
              profilePicture={user.profile.profile_picture}
              size="sm"
              showName={false}
            />
          </div>
        ) : (
          <Button
            isIconOnly
            variant="solid"
            color="primary"
            className="rounded-full"
            onPress={onProfileClick}
          >
            <User className="w-5 h-5" />
          </Button>
        )}
      </div>

      {/* Search Bar */}
      <Input
        placeholder="Search points of interest..."
        value={searchValue}
        onValueChange={handleSearchChange}
        onKeyDown={handleKeyPress}
        startContent={<Search className="w-4 h-4 py-10 text-default-500" />}
        classNames={{
          input: 'text-foreground placeholder:text-default-500',
          inputWrapper: 'bg-default-100 border-divider',
        }}
      />
    </div>
  );
};
