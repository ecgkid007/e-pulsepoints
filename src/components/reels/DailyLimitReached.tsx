/**
 * 🎉 Daily Limit Reached Component
 * 
 * Shown after user watches 10 reels for the day
 * - Celebrates achievement
 * - Awards 250 gems (if not claimed)
 * - Shows "Come back tomorrow" message
 */

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Trophy, 
  Diamond, 
  Calendar, 
  TrendingUp,
  Sparkles,
  Heart,
  X,
  BookOpen
} from 'lucide-react';
import { DAILY_REEL_REWARD } from '@/types/reels';
import { useRewardStore } from '@/stores/rewardStore';
import { useRewardedAd } from '@/hooks/useRewardedAd';

interface DailyLimitReachedProps {
  reelsWatched: number;
  onClaimReward: () => Promise<boolean>;
  rewardClaimed: boolean;
  totalGemsEarned?: number;
  onClose?: () => void;
}

export const DailyLimitReached: React.FC<DailyLimitReachedProps> = ({
  reelsWatched,
  onClaimReward,
  rewardClaimed,
  totalGemsEarned = 0,
  onClose
}) => {
  const [isClaiming, setIsClaiming] = useState(false);
  const [claimed, setClaimed] = useState(rewardClaimed);
  const { addReward } = useRewardStore();
  const { watchAdForReels } = useRewardedAd();

  // Auto-claim reward on mount if not claimed
  useEffect(() => {
    if (!rewardClaimed && !claimed) {
      handleClaimReward();
    }
  }, []);

  const handleClaimReward = async () => {
    if (claimed || isClaiming) return;

    setIsClaiming(true);

    try {
      const success = await onClaimReward();
      
      if (success) {
        setClaimed(true);
        
        // Show reward popup
        addReward('gems', DAILY_REEL_REWARD, 'reels');
      }
    } catch (error) {
      console.error('❌ Error claiming reward:', error);
    } finally {
      setIsClaiming(false);
    }
  };

  const handleExploreChapters = () => {
    onClose?.();
    // Dispatch custom event to navigate to lessons
    window.dispatchEvent(new CustomEvent('navigate-to-lessons'));
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 md:p-4 z-50">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md max-h-[80vh] overflow-y-auto"
      >
        <Card className="bg-white dark:bg-gray-800 shadow-2xl relative">
          {/* Close Button - Top Right */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors shadow-lg"
            aria-label="Close"
          >
            <X className="w-4 h-4 text-gray-700 dark:text-gray-200" />
          </button>

          <CardContent className="pt-6 pb-6 px-4 md:px-6 space-y-4">
            {/* Celebration Icon */}
            <motion.div
              className="flex justify-center mb-4"
              initial={{ scale: 0 }}
              animate={{ scale: 1, rotate: [0, 10, -10, 0] }}
              transition={{ 
                scale: { delay: 0.1 },
                rotate: { delay: 0.2, duration: 0.4 }
              }}
            >
              <div className="relative">
                <Trophy className="w-16 h-16 md:w-20 md:h-20 text-yellow-500" />
                <motion.div
                  className="absolute -top-1 -right-1"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  <Sparkles className="w-6 h-6 md:w-7 md:h-7 text-yellow-400" />
                </motion.div>
              </div>
            </motion.div>

            {/* Heading */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-center mb-4"
            >
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                🎉 Amazing Job!
              </h1>
              <p className="text-gray-600 dark:text-gray-300 text-base">
                You watched {reelsWatched} reels today!
              </p>
            </motion.div>

            {/* Reward Badge */}
            {!claimed ? (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3 }}
                className="flex justify-center mb-4"
              >
                <Badge 
                  variant="default" 
                  className="text-base md:text-lg px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                >
                  <Diamond className="w-4 h-4 md:w-5 md:h-5 mr-2" />
                  +{DAILY_REEL_REWARD} Gems Earned!
                </Badge>
              </motion.div>
            ) : (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3 }}
                className="flex justify-center mb-4"
              >
                <Badge 
                  variant="success" 
                  className="text-base md:text-lg px-4 py-2 bg-green-500 text-white"
                >
                  <Sparkles className="w-4 h-4 md:w-5 md:h-5 mr-2" />
                  Reward Claimed!
                </Badge>
              </motion.div>
            )}

            {/* Stats */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-2 gap-3 mb-4"
            >
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 text-center">
                <TrendingUp className="w-5 h-5 mx-auto mb-1 text-blue-600" />
                <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
                  {reelsWatched}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  Reels Today
                </div>
              </div>

              <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3 text-center">
                <Diamond className="w-5 h-5 mx-auto mb-1 text-purple-600" />
                <div className="text-xl font-bold text-purple-600 dark:text-purple-400">
                  {totalGemsEarned}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  Total Gems
                </div>
              </div>
            </motion.div>

            {/* Come Back Tomorrow */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 rounded-lg p-4 mb-4 text-center"
            >
              <Calendar className="w-10 h-10 mx-auto mb-2 text-orange-500" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                Come Back Tomorrow! 🌟
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                More amazing ECG reels waiting for you tomorrow!
              </p>
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="space-y-2"
            >
              {!claimed && (
                <Button
                  size="lg"
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
                  onClick={handleClaimReward}
                  disabled={isClaiming}
                >
                  {isClaiming ? (
                    <>
                      <Heart className="w-4 h-4 mr-2 animate-pulse" />
                      Claiming...
                    </>
                  ) : (
                    <>
                      <Diamond className="w-4 h-4 mr-2" />
                      Claim {DAILY_REEL_REWARD} Gems
                    </>
                  )}
                </Button>
              )}
              
              {/* Watch Ad for 5 More Reels */}
              <Button
                size="lg"
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                onClick={async () => {
                  const success = await watchAdForReels();
                  if (success) {
                    // Close limit screen and allow 5 more reels
                    onClose?.();
                    // Dispatch event to unlock 5 more reels
                    window.dispatchEvent(new CustomEvent('unlock-bonus-reels', { detail: { count: 5 } }));
                  }
                }}
              >
                📺 Watch Ad for 5 More Reels
              </Button>

              {/* Explore Chapters CTA */}
              <Button
                size="lg"
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
                onClick={handleExploreChapters}
              >
                <BookOpen className="w-4 h-4 mr-2" />
                Explore Chapters
              </Button>

              {onClose && (
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full"
                  onClick={onClose}
                >
                  Close
                </Button>
              )}
            </motion.div>

            {/* Footer Message */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="text-center text-xs text-gray-500 dark:text-gray-400 mt-3"
            >
              Daily limit resets at midnight IST
            </motion.p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default DailyLimitReached;
