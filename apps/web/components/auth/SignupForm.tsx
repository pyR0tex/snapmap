'use client';

import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Input, Textarea } from '@heroui/input';
import { Button } from '@heroui/button';

interface SignupFormProps {
  onBackToLogin: () => void;
}

const SignupForm = ({ onBackToLogin }: SignupFormProps) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    profileDescription: '',
    profilePhoto: null as File | null,
  });
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { signUp } = useAuth();

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFormData((prev) => ({ ...prev, profilePhoto: file }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      setLoading(false);
      return;
    }

    const result = await signUp({
      email: formData.email,
      password: formData.password,
      name: formData.name,
      description: formData.profileDescription,
      profilePhoto: formData.profilePhoto,
    });

    if (result.error) {
      setError(result.error);
    }

    setLoading(false);
  };

  const { name, email, password, confirmPassword, profileDescription } = formData;
  const isFormValid = name && email && password && confirmPassword && agreedToTerms;

  return (
    <div className="max-w-md mx-auto p-6 bg-zinc-700 rounded-lg">
      <h2 className="text-2xl font-bold text-center mb-6">Create Account</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          type="text"
          label="Full Name"
          placeholder="Enter your full name"
          value={name}
          onChange={(e) => handleInputChange('name', e.target.value)}
          isRequired
          variant="faded"
        />

        <Input
          type="email"
          label="Email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => handleInputChange('email', e.target.value)}
          isRequired
          variant="faded"
        />

        <Input
          type="password"
          label="Password"
          placeholder="Create a password (min. 8 characters)"
          value={password}
          onChange={(e) => handleInputChange('password', e.target.value)}
          isRequired
          variant="faded"
        />

        <Input
          type="password"
          label="Confirm Password"
          placeholder="Confirm your password"
          value={confirmPassword}
          onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
          isRequired
          variant="faded"
        />

        <Textarea
          placeholder="Profile Description (Optional)"
          value={profileDescription}
          onChange={(e) => handleInputChange('profileDescription', e.target.value)}
          className="w-full rounded-lg text-foreground resize-none focus:outline-none"
          rows={3}
          variant="faded"
        />

        <div className="space-y-2">
          <label htmlFor="profile-photo" className="text-sm font-medium text-foreground">Profile Photo (Optional)</label>
          <input
            id="profile-photo"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ backgroundColor: '#27272A' }}
            className="w-full p-3 rounded-lg bg-background text-foreground file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:text-sm file:bg-primary file:text-white hover:file:bg-primary/90 "
          />
          {formData.profilePhoto && (
            <div className="text-sm text-foreground-500">
              Selected: {formData.profilePhoto.name}
            </div>
          )}
        </div>

        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="signup-terms"
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(e.target.checked)}
            className="mt-1 accent-primary cursor-pointer"
          />
          <label htmlFor="signup-terms" className="text-sm text-foreground-600 leading-relaxed">
            I agree to the{' '}
            <button type="button" className="text-primary hover:underline cursor-pointer">
              Terms and Conditions
            </button>{' '}
            and{' '}
            <button type="button" className="text-primary hover:underline cursor-pointer">
              Privacy Policy
            </button>
          </label>
        </div>

        {error && <div className="text-danger text-sm text-center">{error}</div>}

        <Button
          type="submit"
          color="primary"
          size="lg"
          className="w-full"
          isLoading={loading}
          isDisabled={!isFormValid}
        >
          {loading ? 'Creating Account...' : 'Create Account'}
        </Button>
      </form>

      <div className="mt-6 text-center">
        <div className="text-sm text-foreground-500">
          Already have an account?{' '}
          <button
            type="button"
            className="text-primary hover:underline font-medium cursor-pointer"
            onClick={onBackToLogin}
          >
            Sign in
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignupForm;
