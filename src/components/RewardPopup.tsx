import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Diamond, Sparkles, PartyPopper, Crown, Zap } from 'lucide-react';
import type { RewardNotification } from '@/stores/rewardStore';

interface RewardPopupProps {
  reward: RewardNotification | null;
  onComplete?: () => void;
  currentXP?: number;
  currentGems?: number;
  currentHearts?: number;
  currentPulsePoints?: number;
}

const RewardPopup: React.FC<RewardPopupProps> = ({ 
  reward, 
  onComplete,
  currentXP = 0,
  currentGems = 0,
  currentHearts = 0,
  currentPulsePoints = 0
}) => {
  const [showPopup, setShowPopup] = useState(false);
  const [particlesVisible, setParticlesVisible] = useState(false);
  const [audioInstance, setAudioInstance] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (reward) {
      setShowPopup(true);
      setParticlesVisible(true);

      // Play celebration sound effect
      const audio = playCelebrationSound(reward.type);
      setAudioInstance(audio);

      // Show for 2 seconds only (subtle)
      const timer = setTimeout(() => {
        setShowPopup(false);
        setParticlesVisible(false);
        setTimeout(() => {
          if (onComplete) {
            onComplete();
          }
        }, 400);
      }, 2000);

      return () => {
        clearTimeout(timer);
        // Stop and cleanup audio when component unmounts or reward changes
        if (audio) {
          audio.pause();
          audio.currentTime = 0;
          audio.src = '';
        }
      };
    }
  }, [reward]); // Removed onComplete from dependencies to prevent re-triggers

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioInstance) {
        audioInstance.pause();
        audioInstance.currentTime = 0;
        audioInstance.src = '';
      }
    };
  }, [audioInstance]);

  const playCelebrationSound = (type: string): HTMLAudioElement | null => {
    try {
      // Single celebration sound - no duplicate sounds
      const audio = new Audio('/sounds/effects/reward.mp3');
      audio.volume = 0.4;
      audio.playbackRate = type === 'gems' ? 1.1 : type === 'hearts' ? 1.0 : 0.95; // Pitch variation per type
      audio.play().catch(err => console.log('Audio play failed:', err));
      return audio;
    } catch (err) {
      console.log('Sound effect not available');
      return null;
    }
  };

  if (!reward) return null;

  const getRewardConfig = () => {
    switch (reward.type) {
      case 'gems':
        return {
          icon: Diamond,
          mascot: '💎',
          color: 'from-blue-400 via-cyan-400 to-blue-600',
          bgColor: 'bg-gradient-to-br from-blue-50 to-cyan-50',
          borderColor: 'border-blue-400',
          textColor: 'text-blue-600',
          shadowColor: 'shadow-blue-500/50',
          label: 'Gems',
          current: currentGems,
          particleColor: '#3B82F6',
          celebration: '🎉'
        };
      case 'hearts':
        return {
          icon: Heart,
          mascot: '❤️',
          color: 'from-red-400 via-pink-400 to-red-600',
          bgColor: 'bg-gradient-to-br from-red-50 to-pink-50',
          borderColor: 'border-red-400',
          textColor: 'text-red-600',
          shadowColor: 'shadow-red-500/50',
          label: 'Hearts',
          current: currentHearts,
          particleColor: '#EF4444',
          celebration: '💖'
        };
      case 'pulsepoints':
        return {
          icon: Zap,
          mascot: '⚡',
          color: 'from-yellow-400 via-amber-400 to-yellow-600',
          bgColor: 'bg-gradient-to-br from-yellow-50 to-amber-50',
          borderColor: 'border-yellow-400',
          textColor: 'text-yellow-600',
          shadowColor: 'shadow-yellow-500/50',
          label: 'PulsePoints',
          current: currentPulsePoints,
          particleColor: '#FBBF24',
          celebration: '⚡'
        };
      default:
        return {
          icon: Diamond,
          mascot: '💎',
          color: 'from-blue-400 to-cyan-500',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-300',
          textColor: 'text-blue-600',
          shadowColor: 'shadow-blue-500/50',
          label: 'Reward',
          current: 0,
          particleColor: '#3B82F6',
          celebration: '🎉'
        };
    }
  };

  const config = getRewardConfig();
  const Icon = config.icon;
  const previousAmount = config.current - reward.amount;

  return (
    <AnimatePresence>
      {showPopup && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 flex items-center justify-center z-[9999] pointer-events-none"
        >
          {/* Heart Mascot Celebration Particles */}
          {particlesVisible && (
            <div className="absolute inset-0">
              {/* Floating mascot hearts */}
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={`mascot-${i}`}
                  initial={{
                    x: '50vw',
                    y: '50vh',
                    scale: 0,
                    opacity: 1,
                    rotate: 0
                  }}
                  animate={{
                    x: `${30 + Math.random() * 40}vw`,
                    y: `${20 + Math.random() * 60}vh`,
                    scale: [0, 1.5, 0],
                    opacity: [0, 1, 0],
                    rotate: [0, 360, 720]
                  }}
                  transition={{
                    duration: 2,
                    delay: i * 0.1,
                    ease: 'easeOut',
                    type: 'tween'
                  }}
                  className="absolute text-4xl select-none pointer-events-none"
                >
                  {config.mascot}
                </motion.div>
              ))}
              
              {/* Celebration confetti */}
              {[...Array(15)].map((_, i) => (
                <motion.div
                  key={`confetti-${i}`}
                  initial={{
                    x: '50vw',
                    y: '50vh',
                    scale: 0,
                    opacity: 1
                  }}
                  animate={{
                    x: `${Math.random() * 100}vw`,
                    y: `${Math.random() * 100}vh`,
                    scale: [0, 1, 0],
                    opacity: [0, 1, 0]
                  }}
                  transition={{
                    duration: 1.8,
                    delay: i * 0.05,
                    ease: 'easeOut',
                    type: 'tween'
                  }}
                  className="absolute text-2xl select-none pointer-events-none"
                >
                  {i % 3 === 0 ? config.celebration : i % 3 === 1 ? '✨' : '🌟'}
                </motion.div>
              ))}
              
              {/* Traditional particles */}
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={`particle-${i}`}
                  initial={{
                    x: '50vw',
                    y: '50vh',
                    scale: 0,
                    opacity: 1
                  }}
                  animate={{
                    x: `${Math.random() * 100}vw`,
                    y: `${Math.random() * 100}vh`,
                    scale: [0, 1, 0],
                    opacity: [0, 1, 0]
                  }}
                  transition={{
                    duration: 1.5,
                    delay: i * 0.05,
                    ease: 'easeOut',
                    type: 'tween'
                  }}
                  className="absolute w-3 h-3 rounded-full"
                  style={{ backgroundColor: config.particleColor }}
                />
              ))}
            </div>
          )}

          {/* Modern Reward Card with Heart Mascot */}
          <motion.div
            initial={{ scale: 0, rotate: -180, y: 100 }}
            animate={{ 
              scale: 1, 
              rotate: 0,
              y: 0
            }}
            exit={{ 
              scale: 0.5, 
              opacity: 0,
              y: -200,
              transition: { duration: 0.5 }
            }}
            transition={{
              type: 'spring',
              stiffness: 200,
              damping: 15
            }}
            className={`${config.bgColor} border-4 ${config.borderColor} rounded-3xl ${config.shadowColor} shadow-2xl p-8 min-w-[300px] pointer-events-auto backdrop-blur-sm bg-opacity-95`}
          >
            {/* Dancing Heart Mascot */}
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                rotate: [0, -10, 10, 0],
                y: [0, -10, 0]
              }}
              transition={{
                duration: 0.8,
                repeat: 3,
                ease: 'easeInOut',
                type: 'tween'
              }}
              className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-6xl select-none"
            >
              ❤️
            </motion.div>

            {/* Sparkles crown effect */}
            <motion.div
              animate={{
                rotate: 360
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'linear'
              }}
              className="absolute -top-4 -right-4"
            >
              <Crown className={`w-10 h-10 ${config.textColor} opacity-80`} />
            </motion.div>

            {/* Floating celebration */}
            <motion.div
              animate={{
                y: [0, -15, 0],
                opacity: [0.7, 1, 0.7]
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
              className="absolute -top-2 -left-2 text-3xl"
            >
              {config.celebration}
            </motion.div>

            {/* Enhanced Icon with Heart Mascot */}
            <motion.div
              className="relative mx-auto mb-6 mt-4"
            >
              {/* Main reward icon with glow */}
              <motion.div
                animate={{
                  scale: [1, 1.3, 1],
                  rotate: [0, 15, -15, 0]
                }}
                transition={{
                  duration: 0.8,
                  repeat: 2,
                  ease: 'easeInOut',
                  type: 'tween'
                }}
                className={`w-24 h-24 mx-auto bg-gradient-to-br ${config.color} rounded-full flex items-center justify-center shadow-xl relative overflow-hidden`}
              >
                <Icon className="w-12 h-12 text-white fill-current drop-shadow-lg" />
                
                {/* Glow effect */}
                <motion.div
                  animate={{
                    opacity: [0.5, 1, 0.5]
                  }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    ease: 'easeInOut'
                  }}
                  className={`absolute inset-0 bg-gradient-to-br ${config.color} rounded-full blur-lg opacity-50 -z-10`}
                />
              </motion.div>
              
              {/* Floating mini hearts around icon */}
              {[...Array(4)].map((_, i) => (
                <motion.div
                  key={`mini-heart-${i}`}
                  animate={{
                    y: [0, -20, 0],
                    x: [0, (i % 2 === 0 ? 10 : -10), 0],
                    opacity: [0, 1, 0],
                    scale: [0.5, 1, 0.5]
                  }}
                  transition={{
                    duration: 2,
                    delay: i * 0.3,
                    repeat: Infinity,
                    ease: 'easeInOut'
                  }}
                  className="absolute text-2xl"
                  style={{
                    top: `${20 + i * 15}%`,
                    left: i < 2 ? '-10px' : 'calc(100% - 10px)'
                  }}
                >
                  💖
                </motion.div>
              ))}
            </motion.div>

            {/* Modern Amount Display */}
            <div className="text-center relative">
              {/* Main amount with bouncy animation */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ 
                  scale: 1,
                  textShadow: "0px 2px 8px rgba(0,0,0,0.2)"
                }}
                transition={{ delay: 0.3, type: 'spring', stiffness: 300, damping: 15 }}
                className={`text-6xl font-black ${config.textColor} mb-3 relative`}
              >
                +{reward.amount}
                
                {/* Sparkle effects on numbers */}
                <motion.span
                  animate={{
                    opacity: [0, 1, 0],
                    scale: [0.8, 1.2, 0.8]
                  }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    delay: 1
                  }}
                  className="absolute -top-2 -right-2 text-2xl"
                >
                  ✨
                </motion.span>
              </motion.div>
              
              {/* Enhanced label with heart */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-xl font-bold text-gray-700 mb-4 flex items-center justify-center gap-2"
              >
                <motion.span
                  animate={{
                    scale: [1, 1.2, 1]
                  }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  {config.mascot}
                </motion.span>
                <span>{config.label} Earned!</span>
                <motion.span
                  animate={{
                    rotate: [0, 20, -20, 0]
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.5
                  }}
                >
                  🎊
                </motion.span>
              </motion.div>

              {/* Enhanced current total */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 }}
                className="flex items-center justify-center gap-3 text-base text-gray-600 bg-white bg-opacity-50 rounded-xl p-3 backdrop-blur-sm"
              >
                <span className="line-through opacity-60 text-sm">{previousAmount}</span>
                <motion.div
                  animate={{
                    x: [0, 10, 0]
                  }}
                  transition={{
                    duration: 0.5,
                    repeat: 2,
                    delay: 0.8
                  }}
                  className="text-xl"
                >
                  →
                </motion.div>
                <motion.span
                  initial={{ scale: 1 }}
                  animate={{ 
                    scale: [1, 1.4, 1],
                    color: [config.textColor, '#10B981', config.textColor]
                  }}
                  transition={{ delay: 0.8, duration: 0.6, type: 'tween' }}
                  className={`font-bold ${config.textColor} text-xl`}
                >
                  {config.current}
                </motion.span>
              </motion.div>

              {/* Source label with mascot */}
              {reward.source && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.9 }}
                  className="mt-4 text-sm text-gray-500 uppercase tracking-wide font-medium flex items-center justify-center gap-2"
                >
                  <span>💝</span>
                  <span>{reward.source.replace(/-/g, ' ')}</span>
                  <span>💝</span>
                </motion.div>
              )}
            </div>

            {/* Enhanced bottom shine effect */}
            <motion.div
              animate={{
                x: ['-100%', '200%']
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'linear',
                delay: 0.5
              }}
              className="absolute bottom-0 left-0 w-1/2 h-2 bg-gradient-to-r from-transparent via-white to-transparent opacity-70 rounded-full"
            />
            
            {/* Pulsing glow around card */}
            <motion.div
              animate={{
                opacity: [0.3, 0.6, 0.3]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
              className={`absolute inset-0 ${config.color} rounded-3xl blur-xl opacity-30 -z-10`}
            />
          </motion.div>

          {/* Enhanced flow-to-header animation with heart trail */}
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ 
              opacity: [0, 1, 0],
              scale: [0.3, 1, 0.2],
              y: [0, -350],
              x: [0, 250]
            }}
            transition={{
              duration: 1.5,
              delay: 2,
              ease: 'easeInOut',
              type: 'tween'
            }}
            className={`absolute top-1/2 left-1/2 w-20 h-20 bg-gradient-to-br ${config.color} rounded-full flex items-center justify-center ${config.shadowColor} shadow-xl`}
          >
            <Icon className="w-10 h-10 text-white" />
            
            {/* Heart trail effect */}
            <motion.div
              animate={{
                opacity: [0, 1, 0],
                scale: [0.5, 1.2, 0]
              }}
              transition={{
                duration: 1.5,
                delay: 2.2,
                ease: 'easeOut'
              }}
              className="absolute -top-2 -left-2 text-2xl"
            >
              💖
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default RewardPopup;
