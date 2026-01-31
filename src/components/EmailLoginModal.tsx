import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, Eye, EyeOff, Mail, Lock, User } from 'lucide-react';

interface EmailLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEmailLogin: (email: string, password: string) => Promise<void>;
  onEmailSignup: (email: string, password: string, displayName: string) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const EmailLoginModal: React.FC<EmailLoginModalProps> = ({
  isOpen,
  onClose,
  onEmailLogin,
  onEmailSignup,
  isLoading,
  error
}) => {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const validateForm = () => {
    if (!email.trim()) {
      setLocalError('Email is required');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setLocalError('Please enter a valid email address');
      return false;
    }
    if (!password.trim()) {
      setLocalError('Password is required');
      return false;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters');
      return false;
    }
    if (isSignup && !displayName.trim()) {
      setLocalError('Display name is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    
    if (!validateForm()) {
      return;
    }

    try {
      if (isSignup) {
        await onEmailSignup(email.trim(), password, displayName.trim());
      } else {
        await onEmailLogin(email.trim(), password);
      }
    } catch (err) {
      console.error('Form submission error:', err);
    }
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setDisplayName('');
    setShowPassword(false);
    setLocalError(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const switchMode = () => {
    setIsSignup(!isSignup);
    setLocalError(null);
  };

  if (!isOpen) return null;

  // Show reviewer hint for Play Store testing
  const isReviewerEmail = email.toLowerCase() === 'epulsepoints@gmail.com';

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-b from-[#6A5BFF]/95 to-[#0FC8FF]/95 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div>
            <h2 className="text-2xl font-bold text-white">
              {isSignup ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="text-purple-200 text-sm mt-1">
              {isSignup ? 'Join E-pulsepoints and start learning' : 'Sign in to continue your journey'}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-white/10 rounded-full transition-all duration-300 group"
            disabled={isLoading}
          >
            <X className="w-5 h-5 text-purple-200 group-hover:text-white transition-colors" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          {/* Display Name (Signup only) */}
          {isSignup && (
            <div className="mb-6">
              <label className="block text-sm font-semibold text-purple-200 mb-3">
                Display Name
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-300" />
                <Input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Enter your display name"
                  className="pl-12 pr-4 py-4 bg-white/10 backdrop-blur-lg border border-white/20 text-white placeholder-purple-300 rounded-xl focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition-all duration-300"
                  disabled={isLoading}
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-purple-200 mb-3">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-300" />
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="pl-12 pr-4 py-4 bg-white/10 backdrop-blur-lg border border-white/20 text-white placeholder-purple-300 rounded-xl focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition-all duration-300"
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Password */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-purple-200 mb-3">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-300" />
              <Input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSignup ? 'Create a password (6+ characters)' : 'Enter your password'}
                className="pl-12 pr-12 py-4 bg-white/10 backdrop-blur-lg border border-white/20 text-white placeholder-purple-300 rounded-xl focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition-all duration-300"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-purple-300 hover:text-white transition-colors duration-300"
                disabled={isLoading}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {(error || localError) && (
            <div className="mb-6 p-4 bg-red-500/20 backdrop-blur-lg border border-red-400/30 rounded-2xl shadow-xl">
              <p className="text-sm text-red-200 font-medium text-center">{error || localError}</p>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full mb-6 h-14 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold rounded-2xl shadow-2xl transition-all duration-300 transform hover:scale-[1.02]"
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span className="text-lg">{isSignup ? 'Creating Account...' : 'Signing In...'}</span>
              </div>
            ) : (
              <span className="text-lg">{isSignup ? 'Create Account' : 'Sign In'}</span>
            )}
          </Button>

          {/* Switch Mode */}
          <div className="text-center">
            <button
              type="button"
              onClick={switchMode}
              className="text-sm text-purple-200 hover:text-white underline transition-colors duration-300 font-medium"
              disabled={isLoading}
            >
              {isSignup 
                ? 'Already have an account? Sign in' 
                : 'Need an account? Create one'}
            </button>
          </div>

          {/* Reviewer credentials removed - will be provided separately */}
        </form>
      </div>
    </div>
  );
};

export default EmailLoginModal;