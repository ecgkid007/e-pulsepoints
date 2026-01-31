import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Diamond, Star, Zap, ChevronUp, X, Info } from 'lucide-react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/firebase';
import { useAuth } from '@/hooks/useAuth';
import { useUISounds } from '@/hooks/useUISounds';
import { useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface UserStats {
  hearts: number;
  gems: number;
  xp: number;
  pulsepoints: number;
  lastUpdated?: any;
}

interface CurrencyInfo {
  title: string;
  description: string;
  usedFor: string[];
  howToEarn: string[];
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  gradient: string;
}

const currencyInfoData: Record<string, CurrencyInfo> = {
  hearts: {
    title: 'Hearts ❤️',
    description: '5 hearts regenerate at midnight. You lose 1 heart when failing a lesson.',
    usedFor: [
      'Required to start any lesson',
      'Practice ECG simulations',
      'Take quizzes and tests'
    ],
    howToEarn: [
      'Auto-regenerate 5 hearts at midnight',
      'Complete daily tasks',
      'Purchase hearts pack in shop'
    ],
    icon: Heart,
    color: 'text-red-500',
    gradient: 'from-red-500 to-pink-600'
  },
  pulsepoints: {
    title: 'PulsePoints ⚡',
    description: 'Premium currency for unlocking advanced content and exclusive features.',
    usedFor: [
      'Unlock advanced modules',
      'Access premium features',
      'Skip progression requirements'
    ],
    howToEarn: [
      'Complete major achievements',
      'Perfect lesson scores (95%+)',
      'Purchase PulsePoint packs in shop'
    ],
    icon: Zap,
    color: 'text-purple-500',
    gradient: 'from-purple-500 to-indigo-600'
  },
  gems: {
    title: 'Gems 💎',
    description: 'Primary currency for purchasing items, upgrades, and customization options.',
    usedFor: [
      'Buy hearts and power-ups in shop',
      'Unlock profile customizations',
      'Purchase learning resources'
    ],
    howToEarn: [
      'Complete lessons (50 gems)',
      'Ace quizzes (100+ gems)',
      'Daily login rewards',
      'Purchase gem packs in shop'
    ],
    icon: Diamond,
    color: 'text-blue-500',
    gradient: 'from-blue-500 to-cyan-600'
  },
  xp: {
    title: 'Experience Points ⭐',
    description: 'Track your learning progress and level up to unlock higher ranks.',
    usedFor: [
      'Level up your profile',
      'Unlock new rank badges',
      'Show your expertise',
      'Compete on leaderboards'
    ],
    howToEarn: [
      'Complete lessons (200 XP)',
      'ECG simulator practice (10-20 XP)',
      'Daily task completion',
      'Quiz achievements'
    ],
    icon: Star,
    color: 'text-yellow-500',
    gradient: 'from-yellow-500 to-orange-600'
  }
};

const FloatingStatsBadge: React.FC<{ hideOnReels?: boolean }> = ({ hideOnReels = false }) => {
  const { user } = useAuth();
  const { playRewardSound, playSwooshSound } = useUISounds();
  const location = useLocation();
  const [stats, setStats] = useState<UserStats>({
    hearts: 0,
    gems: 0,
    xp: 0,
    pulsepoints: 0
  });
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasNewUpdate, setHasNewUpdate] = useState(false);
  const [animatingStats, setAnimatingStats] = useState<Set<string>>(new Set());
  const [showCurrencyInfo, setShowCurrencyInfo] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Hide badge on reels page to prevent overlap with share button
  // Use prop from parent for reliable detection across web and Android
  const isOnReelsPage = hideOnReels || 
    location.pathname === '/reels' || 
    window.location.hash.includes('reels');

  // Click outside to collapse
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsExpanded(false);
      }
    };

    if (isExpanded) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isExpanded]);

  // Subscribe to heart manager events (IMMEDIATE updates)
  useEffect(() => {
    const setupHeartListener = async () => {
      const { heartManager } = await import('@/services/heartManager');
      
      const handleHeartsUpdate = (count: number) => {
        setStats(prev => {
          // Only trigger effects if value actually changed
          if (prev.hearts === count) return prev;
          
          // Trigger animation only for GAINS (not losses)
          if (count > prev.hearts) {
            setAnimatingStats(new Set(['hearts']));
            playRewardSound();
            setHasNewUpdate(true);
            
            setTimeout(() => setAnimatingStats(new Set()), 1000);
            setTimeout(() => setHasNewUpdate(false), 3000);
          }
          
          return { ...prev, hearts: count };
        });
      };
      
      // Initialize with current value
      setStats(prev => ({ ...prev, hearts: heartManager.getHearts() }));
      
      // Subscribe to updates
      heartManager.on('heartsUpdated', handleHeartsUpdate);
      
      return () => {
        heartManager.off('heartsUpdated', handleHeartsUpdate);
      };
    };
    
    const cleanup = setupHeartListener();
    return () => {
      cleanup.then(fn => fn && fn());
    };
  }, [playRewardSound]);

  // Real-time Firebase listener for gems, XP, pulsepoints (NOT hearts)
  useEffect(() => {
    if (!user?.uid) return;

    const userRef = doc(db, 'users', user.uid);
    
    const unsubscribe = onSnapshot(userRef, 
      (docSnapshot) => {
        if (docSnapshot.exists()) {
          const userData = docSnapshot.data();
          const newStats: Partial<UserStats> = {
            // DON'T read hearts from Firebase (use event system)
            gems: userData.gems || 0,
            xp: userData.xp || 0,
            pulsepoints: Math.max(0, userData.pulsepoints !== undefined ? userData.pulsepoints : 1),
          };

          console.log('💎 FloatingStatsBadge: Firebase update received (non-heart stats)', newStats);

          setStats(oldStats => {
            // Check which stats changed and if they increased (not decreased)
            const changedStats = new Set<string>();
            let hasPositiveChange = false;
            
            if (oldStats.gems !== newStats.gems!) {
              changedStats.add('gems');
              if (newStats.gems! > oldStats.gems) hasPositiveChange = true;
            }
            if (oldStats.xp !== newStats.xp!) {
              changedStats.add('xp');
              if (newStats.xp! > oldStats.xp) hasPositiveChange = true;
            }
            if (oldStats.pulsepoints !== newStats.pulsepoints!) {
              changedStats.add('pulsepoints');
              if (newStats.pulsepoints! > oldStats.pulsepoints) hasPositiveChange = true;
            }

            // Only trigger effects if there were actual changes
            if (changedStats.size > 0) {
              setAnimatingStats(changedStats);
              setHasNewUpdate(true);
              
              // Only play reward sound for positive changes (gains, not losses)
              if (hasPositiveChange) {
                triggerFeedback();
              }
              
              // Clear animations after delay
              setTimeout(() => {
                setAnimatingStats(new Set());
              }, 1000);

              // Hide notification dot after 3 seconds
              setTimeout(() => {
                setHasNewUpdate(false);
              }, 3000);
            }
            
            return { ...oldStats, ...newStats };
          });
        }
      },
      (error) => {
        console.error('Firebase listener error:', error);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  const triggerFeedback = async () => {
    // Play reward sound using existing UI sound system
    playRewardSound();
    
    // Vibration only works after user interaction - skip to avoid console warnings
    // The vibrate API is blocked by default until user taps the frame
  };

  const StatItem = ({ 
    icon: Icon, 
    value, 
    label, 
    color, 
    statKey 
  }: { 
    icon: React.ComponentType<{ className?: string }>;
    value: number;
    label: string;
    color: string;
    statKey: string;
  }) => {
    const isAnimating = animatingStats.has(statKey);
    
    return (
      <motion.div
        animate={isAnimating ? {
          scale: [1, 1.1, 1],
          boxShadow: [
            "0 2px 4px rgba(0,0,0,0.1)",
            "0 8px 20px rgba(147, 51, 234, 0.3)",
            "0 2px 4px rgba(0,0,0,0.1)"
          ]
        } : {}}
        onClick={(e) => {
          e.stopPropagation();
          setShowCurrencyInfo(statKey);
          playSwooshSound(); // Play sound feedback
        }}
        className="flex items-center gap-2 p-2 rounded-lg bg-white/10 cursor-pointer hover:bg-white/20 transition-colors"
      >
        <div className={cn("p-1.5 rounded-full", color)}>
          <Icon className="w-3 h-3 text-white" />
        </div>
        <div className="flex flex-col">
          <motion.span 
            key={value}
            initial={{ scale: 1 }}
            animate={isAnimating ? { scale: [1, 1.3, 1] } : {}}
            className="text-white font-bold text-sm"
          >
            {statKey === 'hearts' ? `${value}/5` : value.toLocaleString()}
          </motion.span>
          <span className="text-white/80 text-xs">{label}</span>
        </div>
      </motion.div>
    );
  };

  const toggleExpanded = () => {
    playSwooshSound(); // Play whoosh sound on click
    setIsExpanded(!isExpanded);
    if (!isExpanded) {
      setHasNewUpdate(false); // Hide notification dot when expanded
    }
  };

  if (!user) return null;
  if (isOnReelsPage) return null; // Hide on reels page to prevent overlap

  const currentInfo = showCurrencyInfo ? currencyInfoData[showCurrencyInfo] : null;

  return (
    <>
      {/* Currency Info Modal */}
      <AnimatePresence>
        {showCurrencyInfo && currentInfo && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCurrencyInfo(null)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60]"
            />
            
            {/* Info Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed bottom-32 right-2 sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 z-[70] w-[calc(100%-1rem)] sm:w-96 max-w-md"
            >
              <div className="bg-white rounded-2xl shadow-2xl border-2 border-gray-100 overflow-hidden">
                {/* Header */}
                <div className={cn("p-4 relative bg-gradient-to-r", currentInfo.gradient)}>
                  <button
                    onClick={() => setShowCurrencyInfo(null)}
                    className="absolute top-2 right-2 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors backdrop-blur-sm"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                  
                  <div className="flex items-center gap-3 pr-8">
                    <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
                      <currentInfo.icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-white font-bold text-lg truncate">{currentInfo.title}</h3>
                      <p className="text-white/90 text-xs">Currency Guide</p>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
                  {/* Description */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-3 border border-blue-100">
                    <p className="text-gray-700 text-xs leading-relaxed font-medium">
                      {currentInfo.description}
                    </p>
                  </div>

                  {/* Used For Section */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-5 h-5 bg-purple-100 rounded-lg flex items-center justify-center">
                        <span className="text-xs">🎯</span>
                      </div>
                      <h4 className="text-gray-900 font-bold text-sm">What it's used for:</h4>
                    </div>
                    <ul className="space-y-1.5 ml-1">
                      {currentInfo.usedFor.map((use, index) => (
                        <li key={index} className="flex items-start gap-2 text-xs text-gray-700">
                          <span className="text-purple-500 text-sm flex-shrink-0 mt-0.5">•</span>
                          <span className="leading-relaxed">{use}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* How to Earn Section */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-5 h-5 bg-green-100 rounded-lg flex items-center justify-center">
                        <span className="text-xs">✨</span>
                      </div>
                      <h4 className="text-gray-900 font-bold text-sm">How to earn:</h4>
                    </div>
                    <ul className="space-y-1.5 ml-1">
                      {currentInfo.howToEarn.map((method, index) => (
                        <li key={index} className="flex items-start gap-2 text-xs text-gray-700">
                          <span className="text-green-500 text-sm flex-shrink-0">✓</span>
                          <span className="leading-relaxed">{method}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => setShowCurrencyInfo(null)}
                    className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl text-sm transition-all shadow-lg hover:shadow-xl"
                  >
                    Got it! 👍
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed bottom-20 right-4 z-50"
    >
      <motion.div
        layout
        animate={animatingStats.size > 0 ? {
          scale: [1, 1.1, 1],
          boxShadow: [
            "0 10px 25px -3px rgba(0, 0, 0, 0.1)",
            "0 25px 50px -12px rgba(147, 51, 234, 0.4)", 
            "0 10px 25px -3px rgba(0, 0, 0, 0.1)"
          ]
        } : {}}
        transition={{ duration: 0.6 }}
        className={cn(
          "relative",
          isExpanded 
            ? "bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 rounded-2xl shadow-2xl border border-white/20 overflow-hidden backdrop-blur-sm"
            : "bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 rounded-full shadow-xl border border-white/20 backdrop-blur-sm w-12 h-12 cursor-pointer hover:scale-105 transition-transform"
        )}
        onClick={!isExpanded ? toggleExpanded : undefined}
      >
        {/* Red Notification Dot */}
        {hasNewUpdate && !isExpanded && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow-lg z-10"
          />
        )}

        <AnimatePresence mode="wait">
          {!isExpanded ? (
            // Compact Round Button
            <motion.div
              key="compact"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-12 h-12 flex items-center justify-center"
            >
              <div className="flex items-center justify-center">
                <Heart className="w-4 h-4 text-red-400 fill-red-400" />
                <span className="text-white font-bold text-xs ml-1">{stats.hearts}</span>
              </div>
            </motion.div>
          ) : (
            // Expanded View
            <motion.div
              key="expanded"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-4 min-w-[200px]"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-white font-bold text-sm">Your Stats</h3>
                <button
                  onClick={toggleExpanded}
                  className="text-white/80 hover:text-white transition-colors"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
              </div>
              
              <div className="space-y-2">
                <StatItem
                  icon={Heart}
                  value={stats.hearts}
                  label="Hearts"
                  color="bg-red-500/80"
                  statKey="hearts"
                />
                <StatItem
                  icon={Zap}
                  value={stats.pulsepoints}
                  label="Pulsepoints"
                  color="bg-purple-500/80"
                  statKey="pulsepoints"
                />
                <StatItem
                  icon={Diamond}
                  value={stats.gems}
                  label="Gems"
                  color="bg-blue-500/80"
                  statKey="gems"
                />
                <StatItem
                  icon={Star}
                  value={stats.xp}
                  label="XP"
                  color="bg-yellow-500/80"
                  statKey="xp"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
    </>
  );
};

export default FloatingStatsBadge;