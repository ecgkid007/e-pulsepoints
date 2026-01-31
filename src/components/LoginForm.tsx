import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { signInWithGoogle, signInWithEmail, signUpWithEmail } from '@/firebase';
import { useUISounds } from '@/hooks/useUISounds';
import EmailLoginModal from './EmailLoginModal';
import { Mail } from 'lucide-react';

interface LoginFormProps {
  onLogin: (username: string, email?: string) => void;
  onSkipLogin: () => void;
  showSaveProgressPrompt?: boolean; // New prop to show progress saving message
}

const LoginForm: React.FC<LoginFormProps> = ({ onLogin, onSkipLogin, showSaveProgressPrompt = false }) => {
  const { playBrandSound } = useUISounds();
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Play brand sound when component mounts (logo is revealed)
  useEffect(() => {
    const timer = setTimeout(() => {
      playBrandSound();
    }, 500); // Small delay for better UX

    return () => clearTimeout(timer);
  }, [playBrandSound]);

  // Listen for reviewer access granted event
  useEffect(() => {
    const handleReviewerAccess = (event: CustomEvent) => {
      console.log('🏆 Reviewer access granted:', event.detail);
      // You can trigger additional UI feedback here if needed
    };

    window.addEventListener('reviewerAccessGranted', handleReviewerAccess as EventListener);
    
    return () => {
      window.removeEventListener('reviewerAccessGranted', handleReviewerAccess as EventListener);
    };
  }, []);

  const handleGoogleLogin = async () => {
    try {
      console.log('🔐 Starting Google login process...');
      setIsLoading(true);
      setAuthError(null);
      
      const result = await signInWithGoogle();
      
      if (result.error) {
        console.error('❌ Google sign-in failed:', result.error);
        setAuthError(result.error);
        return;
      }
      
      if (result.user) {
        console.log('✅ Google login successful, calling onLogin...');
        onLogin(result.user.displayName || '', result.user.email || '');
      }
    } catch (error) {
      console.error('❌ Google login error:', error);
      setAuthError('Google sign-in failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailLogin = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      setAuthError(null);
      
      const result = await signInWithEmail(email, password);
      
      if (result.error) {
        setAuthError(result.error);
        return;
      }
      
      if (result.user) {
        console.log('✅ Email login successful:', result.user.email);
        
        if ('isReviewer' in result && result.isReviewer) {
          console.log('🏆 Reviewer account logged in - Premium access granted');
        }
        
        onLogin(result.user.displayName || result.user.email || '', result.user.email || '');
        setShowEmailModal(false);
      }
    } catch (error) {
      console.error('❌ Email login error:', error);
      setAuthError('Email login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSignup = async (email: string, password: string, displayName: string) => {
    try {
      setIsLoading(true);
      setAuthError(null);
      
      const result = await signUpWithEmail(email, password, displayName);
      
      if (result.error) {
        setAuthError(result.error);
        return;
      }
      
      if (result.user) {
        console.log('✅ Email signup successful:', result.user.email);
        
        if ('isReviewer' in result && result.isReviewer) {
          console.log('🏆 Reviewer account created - Premium access granted');
        }
        
        onLogin(displayName || result.user.email || '', result.user.email || '');
        setShowEmailModal(false);
      }
    } catch (error) {
      console.error('❌ Email signup error:', error);
      setAuthError('Account creation failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#4735C7] via-[#2E5DC5] to-[#0A95C5] relative overflow-hidden flex items-center justify-center">
      {/* Animated Background Blobs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
        <div className="absolute top-0 -right-4 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-cyan-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000" />
      </div>

      {/* Content Container - Centered */}
      <div className="relative z-10 w-full max-w-md mx-auto px-4 sm:px-6">
        <div className="bg-white/5 backdrop-blur-sm rounded-3xl p-6 sm:p-8 shadow-2xl border border-white/10">
          
          {/* Mascot with Fade Animation */}
          <div className="mb-6 relative">
            <div className="absolute inset-0 bg-gradient-radial from-emerald-400/30 via-transparent to-transparent blur-2xl" />
            <img 
              src="/images/mascots/heart-mascot-hello.png" 
              alt="Dr. Pulse welcomes you" 
              className="relative w-32 sm:w-40 h-auto mx-auto object-contain animate-fade-in-up"
              style={{
                filter: 'drop-shadow(0 8px 24px rgba(0, 0, 0, 0.15))',
                animation: 'fadeInUp 0.8s ease-out'
              }}
            />
          </div>

          {/* Title - Duolingo Style */}
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2 text-center tracking-tight" 
              style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
            E-PulsePoints
          </h1>
          
          {/* Tagline */}
          <p className="text-white/90 text-sm sm:text-base font-medium mb-6 text-center leading-relaxed">
            Master ECGs daily. Improve. Progress. Excel.
          </p>

          {/* Progress Save Prompt - Contextual */}
          {showSaveProgressPrompt && (
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 mb-6 shadow-lg">
              <div className="flex items-center justify-center mb-2">
                <div className="w-10 h-10 bg-emerald-400 rounded-full flex items-center justify-center shadow-lg">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
              <h3 className="text-base font-bold text-white mb-1.5 text-center">Assessment Complete! 🎉</h3>
              <p className="text-white/90 text-xs sm:text-sm leading-relaxed text-center">
                Sign in to save your progress and personalized learning plan!
              </p>
            </div>
          )}

          {/* Primary CTA Button - Duolingo Green Pill */}
          <button
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="w-full h-14 bg-[#2EE84A] hover:bg-[#28D03D] hover:scale-[1.02] active:scale-[0.98] text-white text-base sm:text-lg font-bold rounded-2xl transition-all duration-200 mb-3 relative overflow-hidden group"
            style={{
              boxShadow: '0 8px 16px rgba(46, 232, 74, 0.35), 0 4px 0 rgba(0,0,0,0.15), inset 0 2px 0 rgba(255,255,255,0.4), inset 0 -2px 0 rgba(0,0,0,0.1)',
            }}
          >
          {isLoading ? (
            <span className="relative z-10 flex items-center justify-center gap-2">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
              />
              <span className="animate-pulse">Signing in...</span>
            </span>
          ) : (
            <span className="relative z-10 flex items-center justify-center gap-2">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#ffffff" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#ffffff" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#ffffff" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#ffffff" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </span>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          {/* Glossy top highlight */}
          <div className="absolute top-0 left-0 right-0 h-[30%] bg-gradient-to-b from-white/30 to-transparent rounded-t-[40px]" />
        </button>

          {/* Secondary Button - Email Login */}
          <button
            onClick={() => setShowEmailModal(true)}
            disabled={isLoading}
            className="w-full h-12 bg-white hover:bg-gray-50 hover:scale-[1.02] active:scale-[0.98] text-gray-800 text-sm sm:text-base font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2.5 group mb-4"
          >
            <Mail className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span>Login with Email</span>
          </button>

          {/* Authentication Error */}
          {authError && (
            <div className="bg-red-500/90 backdrop-blur-sm rounded-xl p-3 mb-4 shadow-lg animate-shake">
              <p className="text-sm text-white text-center font-medium">{authError}</p>
            </div>
          )}

          {/* Continue Without Login Link */}
          <button
            onClick={onSkipLogin}
            disabled={isLoading}
            className="w-full text-white/90 hover:text-white text-sm font-medium transition-colors duration-200 py-2"
          >
            Continue without login →
          </button>

          {/* Footer Links */}
          <div className="mt-6 pt-6 border-t border-white/10 text-white/60 space-y-2">
            <p className="text-xs flex items-center justify-center gap-1.5">
              Built with <span className="text-red-400">❤️</span> by E-PulsePoints
            </p>
            <div className="flex items-center justify-center gap-3 text-xs">
              <a 
                href="https://ecgkid-pulsepoint.web.app/privacy-policy.html" 
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white underline underline-offset-2 transition-colors"
              >
                Privacy
              </a>
              <span>•</span>
              <a 
                href="https://ecgkid-pulsepoint.web.app/terms-of-service.html" 
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white underline underline-offset-2 transition-colors"
              >
                Terms
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Email Login Modal */}
      <EmailLoginModal
        isOpen={showEmailModal}
        onClose={() => {
          setShowEmailModal(false);
          setAuthError(null);
        }}
        onEmailLogin={handleEmailLogin}
        onEmailSignup={handleEmailSignup}
        isLoading={isLoading}
        error={authError}
      />
    </div>
  );
};

export default LoginForm;
