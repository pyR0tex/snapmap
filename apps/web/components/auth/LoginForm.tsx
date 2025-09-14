'use client';

import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Input } from '@heroui/input';
import { Button } from '@heroui/button';

interface LoginFormProps {
  onSwitchToSignup: () => void;
}

const LoginForm = ({ onSwitchToSignup }: LoginFormProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { signIn } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await signIn({ email, password });

    if (result.error) {
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-zinc-700 rounded-lg min-w-md">
      <h2 className="text-2xl font-bold text-center mb-6">Sign In</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          type="email"
          label="Email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          isRequired
          variant="faded"
        />

        <Input
          type="password"
          label="Password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          isRequired
          variant="faded"
        />

        {error && <div className="text-danger text-sm text-center">{error}</div>}

        <Button
          type="submit"
          color="primary"
          size="lg"
          className="w-full"
          isLoading={loading}
          isDisabled={!email || !password}
        >
          {loading ? 'Signing In...' : 'Sign In'}
        </Button>
      </form>

      {/* placeholder for forgot password functionality */}
      <div className="mt-6 text-center space-y-3">
        <div>
          <button
            type="button"
            className="text-sm text-primary hover:underline cursor-pointer"
            onClick={() => {
              // TODO: Implement forgot password functionality
              console.log('Forgot password clicked');
            }}
          >
            Forgot your password?
          </button>
        </div>

        <div className="text-sm text-foreground-500">
          Don't have an account?{' '}
          <button
            type="button"
            className="text-primary hover:underline font-medium cursor-pointer"
            onClick={onSwitchToSignup}
          >
            Sign up
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
