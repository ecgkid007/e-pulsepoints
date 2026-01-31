import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Trophy, 
  Sparkles, 
  X, 
  Share2, 
  Facebook, 
  Twitter, 
  Instagram,
  Copy,
  Check
} from 'lucide-react';
import { useEnhancedSounds } from '@/hooks/useEnhancedSounds';

interface Achievement {
  id: string;
  title: string;
  description: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  reward: {
    xp: number;
    gems?: number;
    title?: string;
  };
}

interface BadgeUnlockPopupProps {
  achievement: Achievement | null;
  isOpen: boolean;
  onClose: () => void;
}

const BadgeUnlockPopup: React.FC<BadgeUnlockPopupProps> = ({ achievement, isOpen, onClose }) => {
  const { playAchievementUnlock, playSuccessChime } = useEnhancedSounds();
  const [copied, setCopied] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (isOpen && achievement) {
      // Play achievement unlock sound
      playAchievementUnlock();
      
      // Show confetti animation
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    }
  }, [isOpen, achievement, playAchievementUnlock]);

  if (!achievement) return null;

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'from-gray-400 to-gray-600';
      case 'rare': return 'from-blue-400 to-blue-600';
      case 'epic': return 'from-purple-400 to-purple-600';
      case 'legendary': return 'from-yellow-400 to-amber-500';
      default: return 'from-gray-400 to-gray-600';
    }
  };

  const getRarityGlow = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'shadow-gray-500/50';
      case 'rare': return 'shadow-blue-500/50';
      case 'epic': return 'shadow-purple-500/50';
      case 'legendary': return 'shadow-yellow-500/50';
      default: return 'shadow-gray-500/50';
    }
  };

  const shareUrl = `${window.location.origin}/achievements/${achievement.id}`;
  const shareText = `🏆 I just unlocked "${achievement.title}" on E-Pulsepoints! ${achievement.description}`;

  const handleShareWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(shareText + '\n' + shareUrl)}`;
    window.open(url, '_blank');
  };

  const handleShareFacebook = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
    window.open(url, '_blank', 'width=600,height=400');
  };

  const handleShareTwitter = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(url, '_blank', 'width=600,height=400');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4"
          onClick={onClose}
        >
          {/* Confetti Effect */}
          {showConfetti && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {[...Array(50)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ 
                    x: '50%', 
                    y: '50%',
                    opacity: 1,
                    scale: 1
                  }}
                  animate={{ 
                    x: `${Math.random() * 100}%`,
                    y: `${Math.random() * 100}%`,
                    opacity: 0,
                    scale: 0,
                    rotate: Math.random() * 360
                  }}
                  transition={{ 
                    duration: 2 + Math.random(),
                    ease: 'easeOut'
                  }}
                  className={`absolute w-3 h-3 rounded-full ${
                    ['bg-yellow-400', 'bg-pink-400', 'bg-purple-400', 'bg-blue-400', 'bg-green-400'][Math.floor(Math.random() * 5)]
                  }`}
                />
              ))}
            </div>
          )}

          <motion.div
            initial={{ scale: 0.8, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.8, y: 50 }}
            transition={{ type: 'spring', duration: 0.5 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-md w-full"
          >
            <Card className="overflow-hidden border-0 shadow-2xl">
              {/* Header with Gradient */}
              <div className={`bg-gradient-to-br ${getRarityColor(achievement.rarity)} p-6 text-white relative overflow-hidden`}>
                <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
                
                {/* Animated stars */}
                <motion.div
                  animate={{ 
                    rotate: 360,
                    scale: [1, 1.2, 1]
                  }}
                  transition={{ 
                    rotate: { duration: 20, repeat: Infinity, ease: 'linear' },
                    scale: { duration: 2, repeat: Infinity }
                  }}
                  className="absolute top-4 right-4"
                >
                  <Sparkles className="w-8 h-8 text-white/50" />
                </motion.div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="absolute top-4 right-14 text-white hover:bg-white/20 z-10"
                >
                  <X className="w-5 h-5" />
                </Button>

                <div className="relative z-10 text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring' }}
                    className="mb-4"
                  >
                    <div className={`inline-block bg-white/20 p-6 rounded-full backdrop-blur-md ${getRarityGlow(achievement.rarity)} shadow-2xl`}>
                      <motion.div
                        animate={{ 
                          rotate: [0, -10, 10, -10, 0],
                          scale: [1, 1.1, 1]
                        }}
                        transition={{ 
                          duration: 0.6,
                          repeat: Infinity,
                          repeatDelay: 2
                        }}
                      >
                        <Trophy className="w-16 h-16 text-white drop-shadow-lg" />
                      </motion.div>
                    </div>
                  </motion.div>

                  <motion.h2 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-3xl font-bold mb-2 drop-shadow-lg"
                  >
                    Achievement Unlocked!
                  </motion.h2>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-white/90 text-sm"
                  >
                    You've earned a new badge
                  </motion.p>
                </div>
              </div>

              {/* Content */}
              <CardContent className="p-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <div className="text-center mb-4">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      {achievement.title}
                    </h3>
                    <Badge className={`bg-gradient-to-r ${getRarityColor(achievement.rarity)} text-white px-3 py-1 text-xs font-semibold uppercase`}>
                      {achievement.rarity}
                    </Badge>
                  </div>

                  <p className="text-gray-600 text-center mb-6">
                    {achievement.description}
                  </p>

                  {/* Rewards */}
                  <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-4 mb-6 border-2 border-yellow-200">
                    <div className="text-center">
                      <p className="text-sm font-semibold text-gray-700 mb-2">🎁 Rewards</p>
                      <div className="flex items-center justify-center gap-4">
                        <div className="flex items-center gap-1">
                          <span className="text-2xl">⚡</span>
                          <span className="font-bold text-lg text-gray-900">{achievement.reward.xp}</span>
                          <span className="text-sm text-gray-600">XP</span>
                        </div>
                        {achievement.reward.gems && (
                          <>
                            <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                            <div className="flex items-center gap-1">
                              <span className="text-2xl">💎</span>
                              <span className="font-bold text-lg text-gray-900">{achievement.reward.gems}</span>
                              <span className="text-sm text-gray-600">Gems</span>
                            </div>
                          </>
                        )}
                      </div>
                      {achievement.reward.title && (
                        <div className="mt-2">
                          <Badge className="bg-purple-100 text-purple-700">
                            Title: {achievement.reward.title}
                          </Badge>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Social Share */}
                  <div className="space-y-3">
                    <p className="text-sm font-semibold text-gray-700 text-center flex items-center justify-center gap-2">
                      <Share2 className="w-4 h-4" />
                      Share Your Achievement
                    </p>
                    
                    <div className="grid grid-cols-2 gap-2">
                      {/* WhatsApp */}
                      <Button
                        onClick={handleShareWhatsApp}
                        className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
                      >
                        <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                        </svg>
                        WhatsApp
                      </Button>

                      {/* Facebook */}
                      <Button
                        onClick={handleShareFacebook}
                        className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
                      >
                        <Facebook className="w-5 h-5 mr-2" />
                        Facebook
                      </Button>

                      {/* Twitter */}
                      <Button
                        onClick={handleShareTwitter}
                        className="bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-600 hover:to-sky-700 text-white"
                      >
                        <Twitter className="w-5 h-5 mr-2" />
                        Twitter
                      </Button>

                      {/* Copy Link */}
                      <Button
                        onClick={handleCopyLink}
                        variant="outline"
                        className="border-2"
                      >
                        {copied ? (
                          <>
                            <Check className="w-5 h-5 mr-2 text-green-600" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-5 h-5 mr-2" />
                            Copy Link
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* Close Button */}
                  <Button
                    onClick={onClose}
                    className="w-full mt-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold"
                  >
                    Continue Learning
                  </Button>
                </motion.div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default BadgeUnlockPopup;
