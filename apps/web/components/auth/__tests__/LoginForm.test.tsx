import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '../../../test/utils';
import { createMockUser } from '../../../test/factories';
import LoginForm from '../LoginForm';

// Mock the useAuth hook
const mockSignIn = vi.fn();
const mockUseAuth = {
  signIn: mockSignIn,
  user: null,
  loading: false,
  signUp: vi.fn(),
  signOut: vi.fn(),
  refetchUser: vi.fn(),
};

vi.mock('../../../hooks/useAuth', () => ({
  useAuth: () => mockUseAuth,
}));

describe('LoginForm', () => {
  const mockOnSwitchToSignup = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render login form with all elements', () => {
      render(<LoginForm onSwitchToSignup={mockOnSwitchToSignup} />);

      expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument();
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
      expect(screen.getByText(/forgot your password/i)).toBeInTheDocument();
      expect(screen.getByText(/don't have an account/i)).toBeInTheDocument();
      expect(screen.getByText(/sign up/i)).toBeInTheDocument();
    });

    it('should have email input with correct attributes', () => {
      render(<LoginForm onSwitchToSignup={mockOnSwitchToSignup} />);

      const emailInput = screen.getByLabelText(/email/i);
      expect(emailInput).toHaveAttribute('type', 'email');
      expect(emailInput).toHaveAttribute('placeholder', 'Enter your email');
      expect(emailInput).toBeRequired();
    });

    it('should have password input with correct attributes', () => {
      render(<LoginForm onSwitchToSignup={mockOnSwitchToSignup} />);

      const passwordInput = screen.getByLabelText(/password/i);
      expect(passwordInput).toHaveAttribute('type', 'password');
      expect(passwordInput).toHaveAttribute('placeholder', 'Enter your password');
      expect(passwordInput).toBeRequired();
    });

    it('should have submit button disabled when form is empty', () => {
      render(<LoginForm onSwitchToSignup={mockOnSwitchToSignup} />);

      const submitButton = screen.getByRole('button', { name: /sign in/i });
      expect(submitButton).toBeDisabled();
    });
  });

  describe('Form Interaction', () => {
    it('should enable submit button when both fields are filled', async () => {
      render(<LoginForm onSwitchToSignup={mockOnSwitchToSignup} />);

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      await fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      await fireEvent.change(passwordInput, { target: { value: 'password123' } });

      expect(submitButton).not.toBeDisabled();
    });

    it('should update email field when typing', async () => {
      render(<LoginForm onSwitchToSignup={mockOnSwitchToSignup} />);

      const emailInput = screen.getByLabelText(/email/i) as HTMLInputElement;
      
      await fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      
      expect(emailInput.value).toBe('test@example.com');
    });

    it('should update password field when typing', async () => {
      render(<LoginForm onSwitchToSignup={mockOnSwitchToSignup} />);

      const passwordInput = screen.getByLabelText(/password/i) as HTMLInputElement;
      
      await fireEvent.change(passwordInput, { target: { value: 'mypassword' } });
      
      expect(passwordInput.value).toBe('mypassword');
    });

    it('should call onSwitchToSignup when sign up link is clicked', async () => {
      render(<LoginForm onSwitchToSignup={mockOnSwitchToSignup} />);

      const signUpLink = screen.getByRole('button', { name: /sign up/i });
      
      await fireEvent.click(signUpLink);
      
      expect(mockOnSwitchToSignup).toHaveBeenCalledTimes(1);
    });

    it('should log forgot password action when clicked', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      
      render(<LoginForm onSwitchToSignup={mockOnSwitchToSignup} />);

      const forgotPasswordLink = screen.getByText(/forgot your password/i);
      
      await fireEvent.click(forgotPasswordLink);
      
      expect(consoleSpy).toHaveBeenCalledWith('Forgot password clicked');
      
      consoleSpy.mockRestore();
    });
  });

  describe('Form Submission', () => {
    it('should call signIn with correct credentials on form submit', async () => {
      mockSignIn.mockResolvedValue({ error: null });
      
      render(<LoginForm onSwitchToSignup={mockOnSwitchToSignup} />);

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const form = emailInput.closest('form')!;

      await fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      await fireEvent.change(passwordInput, { target: { value: 'password123' } });
      await fireEvent.submit(form);

      expect(mockSignIn).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
    });

    it('should show loading state during submission', async () => {
      let resolveSignIn: (value: any) => void;
      const signInPromise = new Promise((resolve) => {
        resolveSignIn = resolve;
      });
      mockSignIn.mockReturnValue(signInPromise);

      render(<LoginForm onSwitchToSignup={mockOnSwitchToSignup} />);

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      await fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      await fireEvent.change(passwordInput, { target: { value: 'password123' } });
      await fireEvent.click(submitButton);

      // Check loading state
      expect(screen.getByText(/signing in.../i)).toBeInTheDocument();
      expect(submitButton).toHaveAttribute('data-disabled', 'true');

      // Resolve the promise
      resolveSignIn!({ error: null });
      
      await waitFor(() => {
        expect(screen.queryByText(/signing in.../i)).not.toBeInTheDocument();
      });
    });

    it('should display error message when sign in fails', async () => {
      const errorMessage = 'Invalid credentials';
      mockSignIn.mockResolvedValue({ error: errorMessage });

      render(<LoginForm onSwitchToSignup={mockOnSwitchToSignup} />);

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      await fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      await fireEvent.change(passwordInput, { target: { value: 'wrongpassword' } });
      await fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(errorMessage)).toBeInTheDocument();
      });
    });

    it('should clear error message on new submission attempt', async () => {
      mockSignIn
        .mockResolvedValueOnce({ error: 'Invalid credentials' })
        .mockResolvedValueOnce({ error: null });

      render(<LoginForm onSwitchToSignup={mockOnSwitchToSignup} />);

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      // First submission with error
      await fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      await fireEvent.change(passwordInput, { target: { value: 'wrongpassword' } });
      await fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
      });

      // Second submission should clear error
      await fireEvent.change(passwordInput, { target: { value: 'correctpassword' } });
      await fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.queryByText('Invalid credentials')).not.toBeInTheDocument();
      });
    });

    it('should prevent form submission when fields are empty', async () => {
      render(<LoginForm onSwitchToSignup={mockOnSwitchToSignup} />);

      const submitButton = screen.getByRole('button', { name: /sign in/i });
      
      // Button should be disabled
      expect(submitButton).toBeDisabled();
      
      // Clicking disabled button should not call signIn
      await fireEvent.click(submitButton);
      expect(mockSignIn).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should have proper form structure with labels', () => {
      render(<LoginForm onSwitchToSignup={mockOnSwitchToSignup} />);

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);

      expect(emailInput).toHaveAccessibleName();
      expect(passwordInput).toHaveAccessibleName();
    });

    it('should have proper button roles and types', () => {
      render(<LoginForm onSwitchToSignup={mockOnSwitchToSignup} />);

      const submitButton = screen.getByRole('button', { name: /sign in/i });
      const signUpButton = screen.getByRole('button', { name: /sign up/i });
      const forgotPasswordButton = screen.getByRole('button', { name: /forgot your password/i });

      expect(submitButton).toHaveAttribute('type', 'submit');
      expect(signUpButton).toHaveAttribute('type', 'button');
      expect(forgotPasswordButton).toHaveAttribute('type', 'button');
    });

    it('should be keyboard navigable', () => {
      render(<LoginForm onSwitchToSignup={mockOnSwitchToSignup} />);

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      // All interactive elements should be focusable
      expect(emailInput).toHaveAttribute('tabIndex');
      expect(passwordInput).toHaveAttribute('tabIndex');
      expect(submitButton).not.toHaveAttribute('tabIndex', '-1');
    });
  });
});