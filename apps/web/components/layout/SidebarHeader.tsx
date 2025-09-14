import { Button } from '@heroui/button';
import { Input } from '@heroui/input';
import { Autocomplete, AutocompleteItem } from '@heroui/autocomplete';
import { Search, User, Filter } from 'lucide-react';
import { useState, useEffect } from 'react';
import { UserAvatar } from '../common/UserAvatar';
import { useAuth } from '../../hooks/useAuth';
import { useCategories } from '../../hooks/useCategories';

interface SidebarHeaderProps {
  onProfileClick: () => void;
  onSearch: (searchTerm: string, categoryId?: number) => void;
  onClearSearch: (clearFn: () => void) => void;
}

export const SidebarHeader = ({ onProfileClick, onSearch, onClearSearch }: SidebarHeaderProps) => {
  const [searchValue, setSearchValue] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const { user } = useAuth();
  const { categories, loading: categoriesLoading } = useCategories();

  // Pass the clear function to parent on mount
  useEffect(() => {
    onClearSearch(() => {
      setSearchValue('');
      setSelectedCategory('');
      setShowAdvanced(false);
    });
  }, [onClearSearch]);

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchValue.trim()) {
      const categoryId = selectedCategory ? parseInt(selectedCategory) : undefined;
      onSearch(searchValue.trim(), categoryId);
    }
  };

  const handleFilterToggle = () => {
    setShowAdvanced(!showAdvanced);
    // If hiding advanced and category was selected, trigger search without category
    if (showAdvanced && selectedCategory && searchValue.trim()) {
      onSearch(searchValue.trim());
      setSelectedCategory('');
    }
  };

  const handleCategoryChange = (key: React.Key | null) => {
    const categoryId = String(key || '');
    setSelectedCategory(categoryId);
    
    // If there's a search term, automatically trigger search with new category
    if (searchValue.trim()) {
      const parsedCategoryId = categoryId ? parseInt(categoryId) : undefined;
      onSearch(searchValue.trim(), parsedCategoryId);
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

      {/* Search Section */}
      <div className="space-y-2">
        <div className="flex gap-2">
          <Input
            placeholder="Search points of interest..."
            value={searchValue}
            onValueChange={handleSearchChange}
            onKeyDown={handleKeyPress}
            startContent={<Search className="w-4 h-4 text-default-500" />}
            classNames={{
              input: 'text-foreground placeholder:text-default-500',
              inputWrapper: 'bg-default-100 border-divider',
            }}
            className="flex-1"
          />
          <Button
            isIconOnly
            variant="flat"
            color={showAdvanced ? "primary" : "default"}
            onPress={handleFilterToggle}
            className="min-w-10"
          >
            <Filter className="w-4 h-4" />
          </Button>
        </div>
        
        {showAdvanced && (
          <Autocomplete
            placeholder="All categories"
            selectedKey={selectedCategory}
            onSelectionChange={handleCategoryChange}
            size="sm"
            variant="bordered"
            isLoading={categoriesLoading}
            classNames={{
              base: "w-full",
              listboxWrapper: "max-h-[200px]",
            }}
          >
            {[
              <AutocompleteItem key="">All Categories</AutocompleteItem>,
              ...categories.map((category) => (
                <AutocompleteItem key={category.id.toString()}>
                  {category.name}
                </AutocompleteItem>
              ))
            ]}
          </Autocomplete>
        )}
      </div>
    </div>
  );
};
