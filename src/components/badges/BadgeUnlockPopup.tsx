/**
 * Badge Unlock Popup - Professional Certificate-Style Celebration
 * 
 * Features:
 * - Beautiful animation on unlock
 * - Professional certificate design
 * - Social media sharing with card
 * - Confetti celebration
 * - Reward display (XP + Gems)
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Share2, 
  Download, 
  Trophy,
  GraduationCap,
  Heart,
  Activity,
  Zap,
  Award,
  Video,
  Flame,
  Star,
  Crown,
  Facebook,
  Twitter,
  Instagram,
  MessageCircle
} from 'lucide-react';
import { Badge, RARITY_COLORS } from '@/data/badges';
import { Share } from '@capacitor/share';
import { Capacitor } from '@capacitor/core';
import Confetti from 'react-confetti';

interface BadgeUnlockPopupProps {
  badge: Badge;
  onClose: () => void;
  onShare?: (platform: string) => void;
  userName?: string; // User's name to display with Dr. prefix
}

const ICON_MAP: Record<string, React.FC<any>> = {
  GraduationCap,
  Trophy,
  Heart,
  Activity,
  Zap,
  Award,
  Video,
  Flame,
  Star,
  Crown
};

export const BadgeUnlockPopup: React.FC<BadgeUnlockPopupProps> = ({ badge, onClose, onShare, userName }) => {
  const [showConfetti, setShowConfetti] = useState(true);
  const [shareCardRef, setShareCardRef] = useState<HTMLDivElement | null>(null);
  const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  
  const IconComponent = ICON_MAP[badge.icon] || Trophy;
  const rarityStyle = RARITY_COLORS[badge.rarity];
  const displayName = userName ? `Dr. ${userName}` : 'Congratulations!';

  // Update window size on resize
  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Stop confetti after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  /**
   * Share badge on social media (native share or web)
   */
  const handleShare = async (platform?: string) => {
    const shareText = `${badge.shareMessage}\n\nJoin me on ECGKid PulsePoints - Master ECG & Save Lives!\nhttps://ecgkid.com`;

    try {
      if (Capacitor.isNativePlatform()) {
        // Native share sheet
        await Share.share({
          title: badge.name,
          text: shareText,
          url: 'https://ecgkid.com',
          dialogTitle: `Share ${badge.name} Badge`
        });
      } else {
        // Web share or copy to clipboard
        if (navigator.share) {
          await navigator.share({
            title: badge.name,
            text: shareText,
            url: 'https://ecgkid.com'
          });
        } else {
          // Fallback: copy to clipboard
          await navigator.clipboard.writeText(shareText);
          alert('Badge share message copied to clipboard!');
        }
      }
      
      onShare?.(platform || 'native');
    } catch (error) {
      console.error('Error sharing badge:', error);
    }
  };

  /**
   * Download badge card as image (web only)
   */
  const handleDownload = async () => {
    if (!shareCardRef) return;

    try {
      // Use html2canvas to capture the card
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(shareCardRef, {
        backgroundColor: 'transparent',
        scale: 2 // Higher quality
      });

      // Download as PNG
      const link = document.createElement('a');
      link.download = `${badge.id}-badge.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Error downloading badge card:', error);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-2 sm:p-4"
        onClick={onClose}
      >
        {/* Confetti Celebration */}
        {showConfetti && (
          <Confetti
            width={windowSize.width}
            height={windowSize.height}
            numberOfPieces={200}
            recycle={false}
            colors={['#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981']}
          />
        )}

        {/* Badge Card */}
        <motion.div
          initial={{ scale: 0.5, rotate: -10, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          exit={{ scale: 0.5, rotate: 10, opacity: 0 }}
          transition={{ type: 'spring', damping: 15 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-sm sm:max-w-md md:max-w-lg"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute -top-8 sm:-top-10 right-0 p-1.5 sm:p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Certificate Card - For Screenshot/Sharing */}
          <div
            ref={setShareCardRef}
            className="relative bg-gradient-to-br from-white to-gray-50 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden"
          >
            {/* Decorative Border */}
            <div className={`absolute inset-0 bg-gradient-to-r ${rarityStyle.bg} opacity-10`} />
            <div className={`absolute inset-0 border-4 sm:border-8 ${rarityStyle.border} opacity-20 rounded-2xl sm:rounded-3xl`} />

            {/* Content */}
            <div className="relative p-4 sm:p-6 md:p-8 space-y-3 sm:space-y-4 md:space-y-6">
              {/* Header */}
              <div className="text-center space-y-1 sm:space-y-2">
                <div className="inline-block px-3 py-0.5 sm:px-4 sm:py-1 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs sm:text-sm font-semibold">
                  🎉 BADGE UNLOCKED
                </div>
                <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">
                  {displayName}
                </h3>
              </div>

              {/* Badge Icon */}
              <div className="flex justify-center">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', delay: 0.2, damping: 12 }}
                  className={`relative w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-full bg-gradient-to-br ${badge.color} ${rarityStyle.glow} shadow-2xl flex items-center justify-center`}
                >
                  <IconComponent className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 text-white" strokeWidth={2.5} />
                  
                  {/* Rarity Badge */}
                  <div className={`absolute -top-1 -right-1 sm:-top-2 sm:-right-2 px-2 py-0.5 sm:px-3 sm:py-1 rounded-full bg-gradient-to-r ${rarityStyle.bg} text-[10px] sm:text-xs font-bold ${rarityStyle.text} shadow-lg uppercase`}>
                    {badge.rarity}
                  </div>
                </motion.div>
              </div>

              {/* Badge Details */}
              <div className="text-center space-y-1 sm:space-y-2">
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">
                  {badge.name}
                </h2>
                <p className="text-gray-600 text-xs sm:text-sm max-w-sm mx-auto px-2">
                  {badge.description}
                </p>
              </div>

              {/* Achievement Criteria */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg sm:rounded-xl p-3 sm:p-4 text-center border border-blue-200">
                <div className="flex items-center justify-center gap-2 text-xs sm:text-sm text-gray-700">
                  <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 flex-shrink-0" />
                  <span className="font-semibold">{badge.criteria.description}</span>
                </div>
              </div>

              {/* Rewards */}
              <div className="flex items-center justify-center gap-4 sm:gap-4 sm:gap-6">
                {badge.reward.xp > 0 && (
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg">
                      <span className="text-white font-bold text-sm sm:text-lg">⚡</span>
                    </div>
                    <div className="text-left">
                      <div className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">+{badge.reward.xp}</div>
                      <div className="text-[10px] sm:text-xs text-gray-600">XP</div>
                    </div>
                  </div>
                )}

                {badge.reward.gems > 0 && (
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center shadow-lg">
                      <span className="text-white font-bold text-sm sm:text-lg">💎</span>
                    </div>
                    <div className="text-left">
                      <div className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">+{badge.reward.gems}</div>
                      <div className="text-[10px] sm:text-xs text-gray-600">Gems</div>
                    </div>
                  </div>
                )}

                {badge.reward.title && (
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <Star className="w-8 h-8 sm:w-10 sm:h-10 text-purple-500" />
                    <div className="text-left">
                      <div className="text-xs sm:text-sm font-bold text-purple-600">{badge.reward.title}</div>
                      <div className="text-[10px] sm:text-xs text-gray-600">New Title</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer - ECGKid Branding */}
              <div className="text-center pt-3 sm:pt-4 border-t border-gray-200">
                <div className="text-xs sm:text-sm font-semibold text-gray-700">ECGKid PulsePoints</div>
                <div className="text-[10px] sm:text-xs text-gray-500">Master ECG • Save Lives</div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-4 sm:mt-6 flex gap-2 sm:gap-3">
            {/* Share Button */}
            <button
              onClick={() => handleShare()}
              className="flex-1 flex items-center justify-center gap-1.5 sm:gap-2 px-4 py-3 sm:px-6 sm:py-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105 text-sm sm:text-base"
            >
              <Share2 className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Share</span>
            </button>

            {/* Download Button (Web Only) */}
            {!Capacitor.isNativePlatform() && (
              <button
                onClick={handleDownload}
                className="flex items-center justify-center gap-1.5 sm:gap-2 px-4 py-3 sm:px-6 sm:py-4 bg-white text-gray-700 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105"
              >
                <Download className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}
          </div>

          {/* Quick Share Icons */}
          <div className="mt-3 sm:mt-4 flex justify-center gap-3 sm:gap-4">
            <button
              onClick={() => handleShare('facebook')}
              className="p-2 sm:p-3 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-lg"
              title="Share on Facebook"
            >
              <Facebook className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              onClick={() => handleShare('twitter')}
              className="p-2 sm:p-3 rounded-full bg-sky-500 text-white hover:bg-sky-600 transition-colors shadow-lg"
              title="Share on Twitter"
            >
              <Twitter className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              onClick={() => handleShare('instagram')}
              className="p-2 sm:p-3 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 text-white hover:opacity-90 transition-opacity shadow-lg"
              title="Share on Instagram"
            >
              <Instagram className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              onClick={() => handleShare('whatsapp')}
              className="p-2 sm:p-3 rounded-full bg-green-500 text-white hover:bg-green-600 transition-colors shadow-lg"
              title="Share on WhatsApp"
            >
              <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default BadgeUnlockPopup;
