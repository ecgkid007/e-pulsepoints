import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import Confetti from 'react-confetti';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Trophy, 
  Star, 
  Flame, 
  Zap, 
  Target, 
  ChevronRight,
  Crown,
  Award,
  Sparkles
} from 'lucide-react';
import { useUISounds } from '@/hooks/useUISounds';

interface CelebrationStats {
  questionsAnswered: number;
  xpEarned: number;
  accuracy?: number;
  perfectUnits?: number;
  totalSlides?: number;
}

interface CelebrationSlideProps {
  title: string;
  message: string;
  stats: CelebrationStats;
  encouragement: string[];
  nextUnitTeaser?: string;
  isLessonComplete?: boolean;
  onContinue: () => void;
}

export const CelebrationSlide: React.FC<CelebrationSlideProps> = ({
  title,
  message,
  stats,
  encouragement,
  nextUnitTeaser,
  isLessonComplete = false,
  onContinue
}) => {
  const { playCorrectSound, playRewardSound } = useUISounds();

  useEffect(() => {
    // Play celebration sound
    playRewardSound();
  }, [playRewardSound]);

  return (
    <div className="w-full max-w-2xl mx-auto px-4 relative">
      {/* Confetti Effect */}
      <Confetti
        width={window.innerWidth}
        height={window.innerHeight}
        recycle={false}
        numberOfPieces={isLessonComplete ? 500 : 200}
        gravity={0.3}
        colors={['#FFD700', '#FF69B4', '#00CED1', '#FF6347', '#7B68EE', '#32CD32']}
      />

      {/* Main Celebration Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ 
          type: "spring", 
          stiffness: 200, 
          damping: 20,
          duration: 0.6
        }}
      >
        <Card className="shadow-2xl border-0 bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 overflow-hidden">
          <CardContent className="p-8 text-center">
            {/* Trophy Icon */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ 
                type: "spring", 
                stiffness: 200, 
                damping: 15,
                delay: 0.2
              }}
              className="mx-auto mb-6"
            >
              <div className="relative inline-block">
                <motion.div
                  animate={{ 
                    rotate: [0, -10, 10, -10, 10, 0],
                    scale: [1, 1.1, 1, 1.1, 1]
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    repeatDelay: 3
                  }}
                  className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-2xl"
                >
                  {isLessonComplete ? (
                    <Crown className="w-14 h-14 text-white" />
                  ) : (
                    <Trophy className="w-14 h-14 text-white" />
                  )}
                </motion.div>
                {/* Sparkles */}
                <motion.div
                  animate={{ 
                    rotate: 360,
                    scale: [1, 1.2, 1]
                  }}
                  transition={{ 
                    rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                    scale: { duration: 2, repeat: Infinity, repeatType: "reverse" }
                  }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <Sparkles className="w-32 h-32 text-yellow-300 opacity-60" />
                </motion.div>
              </div>
            </motion.div>

            {/* Title */}
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-3"
            >
              {title}
            </motion.h2>

            {/* Message */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-lg text-gray-700 font-semibold mb-6"
            >
              {message}
            </motion.p>

            {/* Stats Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6"
            >
              {/* Questions Answered */}
              {stats.questionsAnswered > 0 && (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="bg-white/80 backdrop-blur-sm p-4 rounded-xl shadow-md border-2 border-purple-200"
                >
                  <Target className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-purple-700">{stats.questionsAnswered}</p>
                  <p className="text-xs text-gray-600 font-medium">Questions</p>
                </motion.div>
              )}

              {/* XP Earned */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-white/80 backdrop-blur-sm p-4 rounded-xl shadow-md border-2 border-yellow-200"
              >
                <Zap className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-yellow-700">{stats.xpEarned}</p>
                <p className="text-xs text-gray-600 font-medium">XP Earned</p>
              </motion.div>

              {/* Accuracy */}
              {stats.accuracy !== undefined && stats.accuracy > 0 && (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="bg-white/80 backdrop-blur-sm p-4 rounded-xl shadow-md border-2 border-green-200"
                >
                  <Star className="w-8 h-8 text-green-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-green-700">{Math.round(stats.accuracy * 100)}%</p>
                  <p className="text-xs text-gray-600 font-medium">Accuracy</p>
                </motion.div>
              )}

              {/* Perfect Units */}
              {stats.perfectUnits !== undefined && stats.perfectUnits > 0 && (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="bg-white/80 backdrop-blur-sm p-4 rounded-xl shadow-md border-2 border-pink-200"
                >
                  <Award className="w-8 h-8 text-pink-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-pink-700">{stats.perfectUnits}</p>
                  <p className="text-xs text-gray-600 font-medium">Perfect Units</p>
                </motion.div>
              )}

              {/* Total Slides (Lesson Complete only) */}
              {stats.totalSlides !== undefined && stats.totalSlides > 0 && (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="bg-white/80 backdrop-blur-sm p-4 rounded-xl shadow-md border-2 border-blue-200"
                >
                  <Flame className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-blue-700">{stats.totalSlides}</p>
                  <p className="text-xs text-gray-600 font-medium">Slides Mastered</p>
                </motion.div>
              )}
            </motion.div>

            {/* Encouragement Messages */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="space-y-3 mb-6"
            >
              {encouragement.map((text, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + (index * 0.1) }}
                  className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-xl p-3"
                >
                  <p className="text-sm md:text-base font-semibold text-indigo-800">
                    {text}
                  </p>
                </motion.div>
              ))}
            </motion.div>

            {/* Next Unit Teaser */}
            {nextUnitTeaser && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                className="mb-6"
              >
                <Badge 
                  variant="outline" 
                  className="bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-700 border-blue-300 px-4 py-2 text-sm"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  {nextUnitTeaser}
                </Badge>
              </motion.div>
            )}

            {/* Continue Button */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.0, type: "spring", stiffness: 200 }}
            >
              <Button
                onClick={onContinue}
                size="lg"
                className={`w-full font-bold text-lg py-6 rounded-xl shadow-lg ${
                  isLessonComplete
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
                    : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700'
                } text-white`}
              >
                {isLessonComplete ? (
                  <>
                    🎓 Back to Modules
                    <ChevronRight className="ml-2 w-5 h-5" />
                  </>
                ) : (
                  <>
                    Continue Learning
                    <ChevronRight className="ml-2 w-5 h-5" />
                  </>
                )}
              </Button>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Fun floating elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              y: window.innerHeight + 100,
              x: Math.random() * window.innerWidth,
              rotate: Math.random() * 360
            }}
            animate={{ 
              y: -100,
              x: Math.random() * window.innerWidth,
              rotate: Math.random() * 360 + 360
            }}
            transition={{ 
              duration: 3 + Math.random() * 2,
              delay: Math.random() * 2,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute"
          >
            {i % 3 === 0 ? '⭐' : i % 3 === 1 ? '🎉' : '🏆'}
          </motion.div>
        ))}
      </div>
    </div>
  );
};
