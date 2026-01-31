import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Heart } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';

export default function RateAppDialog() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    checkAndShowDialog();
  }, []);

  const checkAndShowDialog = () => {
    try {
      // Check if already rated
      const hasRated = localStorage.getItem('app_rated');
      if (hasRated === 'true') return;

      // Check last dismissed time
      const lastDismissed = localStorage.getItem('rate_dialog_dismissed');
      if (lastDismissed) {
        const daysSinceDismissal = (Date.now() - parseInt(lastDismissed)) / (1000 * 60 * 60 * 24);
        if (daysSinceDismissal < 15) return; // 15 days cooldown
      }

      // Check install date
      const installDate = localStorage.getItem('app_install_date');
      if (!installDate) {
        localStorage.setItem('app_install_date', Date.now().toString());
        return;
      }
      
      const daysSinceInstall = (Date.now() - parseInt(installDate)) / (1000 * 60 * 60 * 24);
      if (daysSinceInstall < 2) return; // Show after 2 days

      // All conditions met - show dialog
      setIsVisible(true);
    } catch (error) {
      console.error('Error checking rate dialog conditions:', error);
    }
  };

  const handleRate = async () => {
    try {
      const playStoreUrl = 'https://play.google.com/store/apps/details?id=com.ecgkid.pulsepoints';
      const marketUrl = 'market://details?id=com.ecgkid.pulsepoints';

      if (Capacitor.isNativePlatform()) {
        // Try native Play Store first (faster)
        await Browser.open({ 
          url: marketUrl,
          presentationStyle: 'popover'
        }).catch(async () => {
          // Fallback to web URL if Play Store not available
          await Browser.open({ 
            url: playStoreUrl,
            presentationStyle: 'popover'
          });
        });
      } else {
        // Web browser - open in new tab
        window.open(playStoreUrl, '_blank');
      }

      // Mark as rated - never show again
      localStorage.setItem('app_rated', 'true');
      setIsVisible(false);

      // Track analytics (optional)
      console.log('📊 User clicked rate app');
    } catch (error) {
      console.error('Error opening Play Store:', error);
    }
  };

  const handleLater = () => {
    // Show again after 15 days
    localStorage.setItem('rate_dialog_dismissed', Date.now().toString());
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9998]"
            onClick={handleLater}
          />

          {/* Dialog */}
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', bounce: 0.3 }}
              className="bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 rounded-2xl sm:rounded-3xl shadow-2xl max-w-sm w-full p-5 sm:p-6 md:p-8 border-2 border-white/20"
            >
              {/* Dr. Pulse Mascot */}
              <div className="flex justify-center mb-4 sm:mb-5">
                <img 
                  src="/images/mascots/Dr. pulse_won.png" 
                  alt="Dr. Pulse"
                  className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 object-contain"
                />
              </div>

              {/* Title */}
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-center text-white mb-2 sm:mb-3 px-2">
                Enjoying ECGKid?
              </h2>

              {/* Description */}
              <p className="text-center text-white/80 mb-5 sm:mb-6 text-sm sm:text-base leading-relaxed px-2">
                Your feedback helps us improve and reach more medical students! 
                Would you take a moment to rate us? ⭐
              </p>

              {/* Stars Preview */}
              <div className="flex justify-center gap-1.5 sm:gap-2 mb-6 sm:mb-8">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 fill-yellow-400 text-yellow-400"
                  />
                ))}
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 sm:space-y-4">
                {/* Rate Now Button */}
                <button
                  onClick={handleRate}
                  className="w-full py-3 sm:py-4 px-6 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-full font-bold text-sm sm:text-base text-white shadow-lg hover:shadow-purple-500/50 transition-all flex items-center justify-center gap-2 hover:scale-105 transform active:scale-95 touch-manipulation min-h-[48px]"
                >
                  <Heart className="w-4 h-4 sm:w-5 sm:h-5 fill-white" />
                  Rate on Play Store
                </button>

                {/* Later Button */}
                <button
                  onClick={handleLater}
                  className="w-full py-3 sm:py-4 px-6 bg-white/10 backdrop-blur-sm rounded-full font-semibold text-sm sm:text-base text-white hover:bg-white/20 transition-all active:scale-95 touch-manipulation min-h-[48px]"
                >
                  Maybe Later
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

// Helper hook removed - no longer tracking quiz completions
