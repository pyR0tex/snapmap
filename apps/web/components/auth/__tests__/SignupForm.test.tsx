import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '../../../test/utils';
import SignupForm from '../SignupForm';

// Mock the useAuth hook
const mockSignUp = vi.fn();
const mockUseAuth = {
  signUp: mockSignUp,
  user: null,
  loading: false,
  signIn: vi.fn(),
  signOut: vi.fn(),
  refetchUser: vi.fn(),
};

vi.mock('../../../hooks/useAuth', () => ({
  useAuth: () => mockUseAuth,
}));

describe('SignupForm', () => {
  const mockOnBackToLogin = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render signup form with all required elements', () => {
      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      expect(screen.getByRole('heading', { name: /create account/i })).toBeInTheDocument();
      expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/profile description/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/profile photo/i)).toBeInTheDocument();
      expect(screen.getByRole('checkbox', { name: /i agree to the/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
    });

    it('should have all input fields with correct attributes', () => {
      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      const nameInput = screen.getByLabelText(/full name/i);
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/^password$/i);
      const confirmPasswordInput = screen.getByLabelText(/confirm password/i);

      expect(nameInput).toHaveAttribute('type', 'text');
      expect(nameInput).toBeRequired();
      
      expect(emailInput).toHaveAttribute('type', 'email');
      expect(emailInput).toBeRequired();
      
      expect(passwordInput).toHaveAttribute('type', 'password');
      expect(passwordInput).toBeRequired();
      
      expect(confirmPasswordInput).toHaveAttribute('type', 'password');
      expect(confirmPasswordInput).toBeRequired();
    });

    it('should have submit button disabled initially', () => {
      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      const submitButton = screen.getByRole('button', { name: /create account/i });
      expect(submitButton).toBeDisabled();
    });

    it('should have terms checkbox unchecked initially', () => {
      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      const termsCheckbox = screen.getByRole('checkbox', { name: /i agree to the/i });
      expect(termsCheckbox).not.toBeChecked();
    });
  });

  describe('Form Validation', () => {
    it('should enable submit button when all required fields are filled and terms are agreed', async () => {
      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      await fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'John Doe' } });
      await fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'john@example.com' } });
      await fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'password123' } });
      await fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'password123' } });
      await fireEvent.click(screen.getByRole('checkbox', { name: /i agree to the/i }));

      const submitButton = screen.getByRole('button', { name: /create account/i });
      expect(submitButton).not.toBeDisabled();
    });

    it('should show error when passwords do not match', async () => {
      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      await fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'John Doe' } });
      await fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'john@example.com' } });
      await fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'password123' } });
      await fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'differentpassword' } });
      await fireEvent.click(screen.getByRole('checkbox', { name: /i agree to the/i }));

      const submitButton = screen.getByRole('button', { name: /create account/i });
      await fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
      });
    });

    it('should show error when password is too short', async () => {
      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      await fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'John Doe' } });
      await fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'john@example.com' } });
      await fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'short' } });
      await fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'short' } });
      await fireEvent.click(screen.getByRole('checkbox', { name: /i agree to the/i }));

      const submitButton = screen.getByRole('button', { name: /create account/i });
      await fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument();
      });
    });

    it('should remain disabled without terms agreement', async () => {
      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      await fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'John Doe' } });
      await fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'john@example.com' } });
      await fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'password123' } });
      await fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'password123' } });
      // Note: NOT clicking terms checkbox

      const submitButton = screen.getByRole('button', { name: /create account/i });
      expect(submitButton).toBeDisabled();
    });
  });

  describe('File Upload', () => {
    it('should handle profile photo upload', async () => {
      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      const file = new File(['test'], 'profile.jpg', { type: 'image/jpeg' });
      const fileInput = screen.getByLabelText(/profile photo/i);

      await fireEvent.change(fileInput, { target: { files: [file] } });

      await waitFor(() => {
        expect(screen.getByText(/selected: profile.jpg/i)).toBeInTheDocument();
      });
    });

    it('should accept only image files', () => {
      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      const fileInput = screen.getByLabelText(/profile photo/i);
      expect(fileInput).toHaveAttribute('accept', 'image/*');
    });

    it('should clear selected file when no file is chosen', async () => {
      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      const file = new File(['test'], 'profile.jpg', { type: 'image/jpeg' });
      const fileInput = screen.getByLabelText(/profile photo/i);

      // First select a file
      await fireEvent.change(fileInput, { target: { files: [file] } });
      await waitFor(() => {
        expect(screen.getByText(/selected: profile.jpg/i)).toBeInTheDocument();
      });

      // Then clear the selection
      await fireEvent.change(fileInput, { target: { files: [] } });
      
      await waitFor(() => {
        expect(screen.queryByText(/selected: profile.jpg/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('Form Submission', () => {
    const fillValidForm = async (includePhoto = false) => {
      await fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'John Doe' } });
      await fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'john@example.com' } });
      await fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'password123' } });
      await fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'password123' } });
      await fireEvent.change(screen.getByPlaceholderText(/profile description/i), { target: { value: 'Test description' } });
      
      if (includePhoto) {
        const file = new File(['test'], 'profile.jpg', { type: 'image/jpeg' });
        await fireEvent.change(screen.getByLabelText(/profile photo/i), { target: { files: [file] } });
      }
      
      await fireEvent.click(screen.getByRole('checkbox', { name: /i agree to the/i }));
    };

    it('should call signUp with correct data on successful submission', async () => {
      mockSignUp.mockResolvedValue({ error: null });
      
      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      await fillValidForm();

      const submitButton = screen.getByRole('button', { name: /create account/i });
      await fireEvent.click(submitButton);

      expect(mockSignUp).toHaveBeenCalledWith({
        email: 'john@example.com',
        password: 'password123',
        name: 'John Doe',
        description: 'Test description',
        profilePhoto: null,
      });
    });

    it('should call signUp with profile photo when provided', async () => {
      mockSignUp.mockResolvedValue({ error: null });
      
      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      await fillValidForm(true);

      const submitButton = screen.getByRole('button', { name: /create account/i });
      await fireEvent.click(submitButton);

      expect(mockSignUp).toHaveBeenCalledWith({
        email: 'john@example.com',
        password: 'password123',
        name: 'John Doe',
        description: 'Test description',
        profilePhoto: expect.any(File),
      });
    });

    it('should show loading state during submission', async () => {
      let resolveSignUp: (value: any) => void;
      const signUpPromise = new Promise((resolve) => {
        resolveSignUp = resolve;
      });
      mockSignUp.mockReturnValue(signUpPromise);

      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      await fillValidForm();

      const submitButton = screen.getByRole('button', { name: /create account/i });
      await fireEvent.click(submitButton);

      // Check loading state
      expect(screen.getByText(/creating account.../i)).toBeInTheDocument();
      expect(submitButton).toHaveAttribute('data-disabled', 'true');

      // Resolve the promise
      resolveSignUp!({ error: null });
      
      await waitFor(() => {
        expect(screen.queryByText(/creating account.../i)).not.toBeInTheDocument();
      });
    });

    it('should display error message when signup fails', async () => {
      const errorMessage = 'Email already exists';
      mockSignUp.mockResolvedValue({ error: errorMessage });

      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      await fillValidForm();

      const submitButton = screen.getByRole('button', { name: /create account/i });
      await fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(errorMessage)).toBeInTheDocument();
      });
    });

    it('should clear error message on new submission attempt', async () => {
      mockSignUp
        .mockResolvedValueOnce({ error: 'Email already exists' })
        .mockResolvedValueOnce({ error: null });

      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      await fillValidForm();

      const submitButton = screen.getByRole('button', { name: /create account/i });
      
      // First submission with error
      await fireEvent.click(submitButton);
      await waitFor(() => {
        expect(screen.getByText('Email already exists')).toBeInTheDocument();
      });

      // Second submission should clear error
      await fireEvent.click(submitButton);
      await waitFor(() => {
        expect(screen.queryByText('Email already exists')).not.toBeInTheDocument();
      });
    });
  });

  describe('Navigation', () => {
    it('should call onBackToLogin when sign in link is clicked', async () => {
      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      const signInLink = screen.getByRole('button', { name: /sign in/i });
      await fireEvent.click(signInLink);

      expect(mockOnBackToLogin).toHaveBeenCalledTimes(1);
    });
  });

  describe('Form Field Updates', () => {
    it('should update all form fields correctly', async () => {
      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      const nameInput = screen.getByLabelText(/full name/i) as HTMLInputElement;
      const emailInput = screen.getByLabelText(/email/i) as HTMLInputElement;
      const passwordInput = screen.getByLabelText(/^password$/i) as HTMLInputElement;
      const confirmPasswordInput = screen.getByLabelText(/confirm password/i) as HTMLInputElement;
      const descriptionInput = screen.getByPlaceholderText(/profile description/i) as HTMLTextAreaElement;

      await fireEvent.change(nameInput, { target: { value: 'Jane Smith' } });
      await fireEvent.change(emailInput, { target: { value: 'jane@example.com' } });
      await fireEvent.change(passwordInput, { target: { value: 'mypassword' } });
      await fireEvent.change(confirmPasswordInput, { target: { value: 'mypassword' } });
      await fireEvent.change(descriptionInput, { target: { value: 'My description' } });

      expect(nameInput.value).toBe('Jane Smith');
      expect(emailInput.value).toBe('jane@example.com');
      expect(passwordInput.value).toBe('mypassword');
      expect(confirmPasswordInput.value).toBe('mypassword');
      expect(descriptionInput.value).toBe('My description');
    });
  });

  describe('Accessibility', () => {
    it('should have proper form structure with labels', () => {
      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      const nameInput = screen.getByLabelText(/full name/i);
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/^password$/i);
      const confirmPasswordInput = screen.getByLabelText(/confirm password/i);

      expect(nameInput).toHaveAccessibleName();
      expect(emailInput).toHaveAccessibleName();
      expect(passwordInput).toHaveAccessibleName();
      expect(confirmPasswordInput).toHaveAccessibleName();
    });

    it('should have proper checkbox labeling', () => {
      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      const termsCheckbox = screen.getByRole('checkbox', { name: /i agree to the/i });
      expect(termsCheckbox).toHaveAccessibleName();
      expect(termsCheckbox).toHaveAttribute('id', 'signup-terms');
    });

    it('should have proper button types', () => {
      render(<SignupForm onBackToLogin={mockOnBackToLogin} />);

      const submitButton = screen.getByRole('button', { name: /create account/i });
      const signInButton = screen.getByRole('button', { name: /sign in/i });

      expect(submitButton).toHaveAttribute('type', 'submit');
      expect(signInButton).toHaveAttribute('type', 'button');
    });
  });
});