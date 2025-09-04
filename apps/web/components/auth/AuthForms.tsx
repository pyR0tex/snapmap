'use client';

import { useState } from 'react';
import LoginForm from './LoginForm';
import SignupForm from './SignupForm';

const AuthForms = () => {
  const [isSignup, setIsSignup] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {isSignup ? (
        <SignupForm onBackToLogin={() => setIsSignup(false)} />
      ) : (
        <LoginForm onSwitchToSignup={() => setIsSignup(true)} />
      )}
    </div>
  );
};

export default AuthForms;
