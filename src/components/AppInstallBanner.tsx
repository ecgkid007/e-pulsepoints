import React, { useState, useEffect } from 'react';
import { X, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Capacitor } from '@capacitor/core';

export const AppInstallBanner: React.FC = () => {
  const [showBanner, setShowBanner] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    // Don't show if already in app
    if (Capacitor.isNativePlatform()) return;

    // Don't show if user dismissed recently
    const dismissed = localStorage.getItem('installBannerDismissed');
    if (dismissed) {
      const dismissTime = parseInt(dismissed);
      const daysSinceDismiss = (Date.now() - dismissTime) / (1000 * 60 * 60 * 24);
      if (daysSinceDismiss < 7) return; // Don't show for 7 days after dismiss
    }

    // Check if user is on mobile
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (!isMobile) return;

    // Listen for PWA install prompt
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowBanner(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    // For Android, show banner immediately if not installed
    if (/Android/i.test(navigator.userAgent)) {
      setTimeout(() => setShowBanner(true), 2000);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstall = async () => {
    // For Android, redirect to Play Store
    if (/Android/i.test(navigator.userAgent)) {
      window.open('https://play.google.com/store/apps/details?id=com.ecgkid.pulsepoints', '_blank');
      handleDismiss();
      return;
    }

    // For PWA install
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`User response to install prompt: ${outcome}`);
      setDeferredPrompt(null);
      setShowBanner(false);
    }
  };

  const handleDismiss = () => {
    localStorage.setItem('installBannerDismissed', Date.now().toString());
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-20 md:bottom-4 left-0 right-0 z-50 px-4 animate-in slide-in-from-bottom duration-300">
      <div className="max-w-md mx-auto bg-gradient-to-r from-blue-600 via-blue-700 to-blue-900 text-white rounded-2xl shadow-2xl p-4 border-2 border-white/20">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-12 h-12 bg-white rounded-xl flex items-center justify-center text-2xl shadow-lg">
            📱
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-base mb-1">Get ECGKid App!</h3>
            <p className="text-sm text-blue-100 leading-tight">
              Download our app for the best learning experience
            </p>
          </div>
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 text-white/80 hover:text-white transition-colors p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="mt-3 flex gap-2">
          <Button
            onClick={handleInstall}
            className="flex-1 bg-white text-blue-700 hover:bg-blue-50 font-semibold shadow-md"
            size="sm"
          >
            <Download className="w-4 h-4 mr-2" />
            Install App
          </Button>
          <Button
            onClick={handleDismiss}
            variant="ghost"
            className="text-white hover:bg-white/10"
            size="sm"
          >
            Later
          </Button>
        </div>
      </div>
    </div>
  );
};
