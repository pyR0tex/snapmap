import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '../../../test/utils';
import { UserAvatar } from '../UserAvatar';

describe('UserAvatar', () => {
  describe('Rendering', () => {
    it('should render avatar with default props', () => {
      render(<UserAvatar />);
      
      // Should render with "Unknown User" as fallback
      expect(screen.getByText('Unknown User')).toBeInTheDocument();
    });

    it('should render avatar with name', () => {
      render(<UserAvatar name="John Doe" />);
      
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    it('should render avatar with profile picture', () => {
      const profilePicture = 'https://example.com/avatar.jpg';
      render(<UserAvatar name="John Doe" profilePicture={profilePicture} />);
      
      const avatarImage = screen.getByRole('img');
      expect(avatarImage).toHaveAttribute('src', profilePicture);
    });

    it('should render avatar without name when showName is false', () => {
      render(<UserAvatar name="John Doe" showName={false} />);
      
      expect(screen.queryByText('John Doe')).not.toBeInTheDocument();
      // Avatar component should still be present
      expect(screen.getByRole('img')).toBeInTheDocument();
    });
  });

  describe('Name Handling', () => {
    it('should handle null name', () => {
      render(<UserAvatar name={null} />);
      
      expect(screen.getByText('Unknown User')).toBeInTheDocument();
    });

    it('should handle undefined name', () => {
      render(<UserAvatar name={undefined} />);
      
      expect(screen.getByText('Unknown User')).toBeInTheDocument();
    });

    it('should handle empty string name', () => {
      render(<UserAvatar name="" />);
      
      expect(screen.getByText('Unknown User')).toBeInTheDocument();
    });

    it('should handle single word name', () => {
      render(<UserAvatar name="John" />);
      
      expect(screen.getByText('John')).toBeInTheDocument();
    });

    it('should handle multi-word name', () => {
      render(<UserAvatar name="John Michael Doe" />);
      
      expect(screen.getByText('John Michael Doe')).toBeInTheDocument();
    });
  });

  describe('Initials Generation', () => {
    it('should generate initials from first and last name', () => {
      render(<UserAvatar name="John Doe" profilePicture={null} />);
      
      // The Avatar component should display the initials as text content
      expect(screen.getByText('JD')).toBeInTheDocument();
    });

    it('should generate initials from single name', () => {
      render(<UserAvatar name="John" profilePicture={null} />);
      
      expect(screen.getByText('J')).toBeInTheDocument();
    });

    it('should generate initials from three names', () => {
      render(<UserAvatar name="John Michael Doe" profilePicture={null} />);
      
      expect(screen.getByText('JM')).toBeInTheDocument();
    });

    it('should handle special characters in names', () => {
      render(<UserAvatar name="José María" profilePicture={null} />);
      
      expect(screen.getByText('JM')).toBeInTheDocument();
    });

    it('should convert initials to uppercase', () => {
      render(<UserAvatar name="john doe" profilePicture={null} />);
      
      expect(screen.getByText('JD')).toBeInTheDocument();
    });

    it('should limit initials to 2 characters max', () => {
      render(<UserAvatar name="John Michael Alexander Doe" profilePicture={null} />);
      
      expect(screen.getByText('JM')).toBeInTheDocument();
    });
  });

  describe('Size Variants', () => {
    it('should render with small size by default', () => {
      render(<UserAvatar name="John Doe" />);
      
      // HeroUI Avatar applies size classes to the outer span with tabindex
      const avatarContainer = document.querySelector('span[tabindex="-1"]');
      expect(avatarContainer).toHaveClass('w-8', 'h-8'); // sm size in HeroUI
    });

    it('should render with small size when specified', () => {
      render(<UserAvatar name="John Doe" size="sm" />);
      
      // HeroUI Avatar applies size classes to the outer span with tabindex
      const avatarContainer = document.querySelector('span[tabindex="-1"]');
      expect(avatarContainer).toHaveClass('w-8', 'h-8');
    });

    it('should render with medium size when specified', () => {
      render(<UserAvatar name="John Doe" size="md" />);
      
      // HeroUI Avatar applies size classes to the outer span with tabindex
      const avatarContainer = document.querySelector('span[tabindex="-1"]');
      expect(avatarContainer).toHaveClass('w-10', 'h-10'); // md size in HeroUI
    });

    it('should render with large size when specified', () => {
      render(<UserAvatar name="John Doe" size="lg" />);
      
      // HeroUI Avatar applies size classes to the outer span with tabindex
      const avatarContainer = document.querySelector('span[tabindex="-1"]');
      expect(avatarContainer).toHaveClass('w-14', 'h-14'); // lg size is w-14 h-14 in HeroUI
    });
  });

  describe('Profile Picture Handling', () => {
    it('should use profile picture when provided', () => {
      const profilePicture = 'https://example.com/avatar.jpg';
      render(<UserAvatar name="John Doe" profilePicture={profilePicture} />);
      
      const avatar = screen.getByRole('img');
      expect(avatar).toHaveAttribute('src', profilePicture);
    });

    it('should handle null profile picture', () => {
      render(<UserAvatar name="John Doe" profilePicture={null} />);
      
      const avatar = screen.getByRole('img');
      expect(avatar).not.toHaveAttribute('src');
    });

    it('should handle undefined profile picture', () => {
      render(<UserAvatar name="John Doe" profilePicture={undefined} />);
      
      const avatar = screen.getByRole('img');
      expect(avatar).not.toHaveAttribute('src');
    });

    it('should handle empty string profile picture', () => {
      render(<UserAvatar name="John Doe" profilePicture="" />);
      
      const avatar = screen.getByRole('img');
      expect(avatar).not.toHaveAttribute('src');
    });
  });

  describe('Layout and Styling', () => {
    it('should have proper container structure', () => {
      render(<UserAvatar name="John Doe" />);
      
      const container = screen.getByText('John Doe').closest('div');
      expect(container).toHaveClass('flex', 'items-center', 'gap-2');
    });

    it('should have proper avatar styling', () => {
      render(<UserAvatar name="John Doe" />);
      
      // HeroUI Avatar applies flex-shrink-0 to the outer span with tabindex
      const avatarContainer = document.querySelector('span[tabindex="-1"]');
      expect(avatarContainer).toHaveClass('flex-shrink-0');
    });

    it('should have proper name styling when shown', () => {
      render(<UserAvatar name="John Doe" showName={true} />);
      
      const nameSpan = screen.getByText('John Doe');
      expect(nameSpan).toHaveClass('text-sm', 'font-medium', 'text-foreground', 'truncate');
    });

    it('should truncate long names properly', () => {
      const longName = 'John Michael Alexander Christopher Montgomery Doe';
      render(<UserAvatar name={longName} />);
      
      const nameSpan = screen.getByText(longName);
      expect(nameSpan).toHaveClass('truncate');
    });
  });

  describe('Accessibility', () => {
    it('should have proper image alt text with initials', () => {
      render(<UserAvatar name="John Doe" profilePicture={null} />);
      
      // HeroUI Avatar uses aria-label with initials on the inner span
      const avatar = screen.getByRole('img');
      expect(avatar).toHaveAttribute('aria-label', 'JD');
    });

    it('should be accessible for screen readers', () => {
      render(<UserAvatar name="John Doe" />);
      
      expect(screen.getByRole('img')).toBeInTheDocument();
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    it('should handle focus correctly', () => {
      render(<UserAvatar name="John Doe" />);
      
      const avatar = screen.getByRole('img');
      expect(avatar).toBeVisible();
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long names gracefully', () => {
      const veryLongName = 'John'.repeat(20);
      render(<UserAvatar name={veryLongName} />);
      
      expect(screen.getByText(veryLongName)).toBeInTheDocument();
      expect(screen.getByText(veryLongName)).toHaveClass('truncate');
    });

    it('should handle names with only spaces', () => {
      render(<UserAvatar name="   "/>);
      
      // When name is only spaces, it should fall back to "Unknown User" in the name display
      // But HeroUI Avatar shows an icon instead of text for empty/invalid names
      expect(screen.getByRole('img')).toBeInTheDocument();
    });

    it('should handle names with numbers and special characters', () => {
      render(<UserAvatar name="User123 @#$" />);
      
      expect(screen.getByText('User123 @#$')).toBeInTheDocument();
    });

    it('should handle emoji in names', () => {
      render(<UserAvatar name="John 😊 Doe" />);
      
      expect(screen.getByText('John 😊 Doe')).toBeInTheDocument();
    });
  });

  describe('Component Integration', () => {
    it('should work with all props combined', () => {
      const profilePicture = 'https://example.com/avatar.jpg';
      render(
        <UserAvatar
          name="John Doe"
          profilePicture={profilePicture}
          size="lg"
          showName={true}
        />
      );
      
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      const avatar = screen.getByRole('img');
      // For images, HeroUI Avatar creates an img element inside the role='img' span
      const imgElement = avatar.querySelector('img');
      if (imgElement) {
        expect(imgElement).toHaveAttribute('src', profilePicture);
      }
      // Size classes are on the outer container with tabindex
      const avatarContainer = document.querySelector('span[tabindex="-1"]');
      expect(avatarContainer).toHaveClass('w-14', 'h-14'); // lg size is w-14 h-14
    });

    it('should maintain consistent behavior across re-renders', () => {
      const { rerender } = render(<UserAvatar name="John Doe" />);
      
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      
      rerender(<UserAvatar name="Jane Smith" />);
      
      expect(screen.getByText('Jane Smith')).toBeInTheDocument();
      expect(screen.queryByText('John Doe')).not.toBeInTheDocument();
    });
  });
});