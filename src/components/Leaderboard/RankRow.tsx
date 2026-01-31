import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, Award, Star, Crown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { ExamResult } from '@/types/examTypes';

interface RankRowProps {
  result: ExamResult;
  rank: number;
  isCurrentUser: boolean;
  showRewards: boolean;
}

export const RankRow: React.FC<RankRowProps> = ({
  result,
  rank,
  isCurrentUser,
  showRewards
}) => {
  const getRankIcon = () => {
    switch (rank) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-500" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Medal className="w-6 h-6 text-amber-600" />;
      default:
        return <Award className="w-5 h-5 text-blue-500" />;
    }
  };

  const getRankBadge = () => {
    const baseClasses = "w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm";
    
    switch (rank) {
      case 1:
        return `${baseClasses} bg-gradient-to-r from-yellow-400 to-yellow-600`;
      case 2:
        return `${baseClasses} bg-gradient-to-r from-gray-300 to-gray-500`;
      case 3:
        return `${baseClasses} bg-gradient-to-r from-amber-500 to-amber-700`;
      default:
        return `${baseClasses} bg-gradient-to-r from-blue-400 to-blue-600`;
    }
  };

  const getRewardText = () => {
    if (rank === 1) return "Certificate + Badge + 500 gems";
    if (rank <= 50) return "1000 gems + Certificate";
    if (rank <= 100) return "500 gems + Certificate";
    return "No reward";
  };

  const getScoreBarColor = () => {
    const percentage = (result.score / 100) * 100;
    if (percentage >= 90) return "from-yellow-400 to-yellow-600";
    if (percentage >= 80) return "from-green-400 to-green-600";
    if (percentage >= 70) return "from-blue-400 to-blue-600";
    if (percentage >= 60) return "from-purple-400 to-purple-600";
    return "from-gray-400 to-gray-600";
  };

  const percentage = (result.score / 100) * 100;

  return (
    <Card className={`
      transition-all duration-300 hover:shadow-lg
      ${isCurrentUser 
        ? 'bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-300 shadow-lg' 
        : 'bg-white/95 backdrop-blur-sm border-0'
      }
    `}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          {/* Rank & User Info */}
          <div className="flex items-center gap-4 flex-1">
            {/* Rank Badge */}
            <motion.div
              whileHover={{ scale: 1.1 }}
              className={getRankBadge()}
            >
              {rank}
            </motion.div>

            {/* Rank Icon */}
            <div className="hidden sm:block">
              {getRankIcon()}
            </div>

            {/* User Info */}
            <div className="flex-1 min-w-0">
              {isCurrentUser && (
                <motion.div
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded-full mb-1"
                >
                  <Star className="w-3 h-3" fill="currentColor" />
                  You
                </motion.div>
              )}
              
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                <div className="font-medium text-gray-800 truncate">
                  {isCurrentUser ? 'You' : `Candidate ${result.uid.slice(-6)}`}
                </div>
                <div className="text-sm text-gray-600">
                  {result.totalCorrect}/20 correct
                </div>
              </div>
            </div>
          </div>

          {/* Score & Progress */}
          <div className="flex items-center gap-4">
            {/* Score Bar (Duolingo Style) */}
            <div className="hidden md:block w-24">
              <div className="text-xs text-gray-600 mb-1 text-right">{result.score}/100</div>
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 1, delay: 0.2 }}
                  className={`h-full bg-gradient-to-r ${getScoreBarColor()} relative`}
                >
                  <motion.div
                    animate={{ x: ['-100%', '100%'] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-y-0 w-4 bg-white/30 skew-x-12"
                  />
                </motion.div>
              </div>
            </div>

            {/* Score Display */}
            <div className="text-right">
              <motion.div
                animate={{ scale: isCurrentUser ? [1, 1.05, 1] : 1 }}
                transition={{ duration: 2, repeat: isCurrentUser ? Infinity : 0 }}
                className={`text-xl font-bold ${
                  isCurrentUser ? 'text-blue-600' : 'text-gray-800'
                }`}
              >
                {result.score}
              </motion.div>
              <div className="text-xs text-gray-600">points</div>
            </div>
          </div>
        </div>

        {/* Rewards (shown for top performers) */}
        {showRewards && rank <= 100 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ delay: 0.3 }}
            className="mt-3 pt-3 border-t border-gray-100"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-600">Reward:</span>
              <span className={`font-medium ${
                rank === 1 ? 'text-yellow-600' :
                rank <= 50 ? 'text-green-600' :
                'text-blue-600'
              }`}>
                {getRewardText()}
              </span>
            </div>
          </motion.div>
        )}

        {/* Current user highlight effect */}
        {isCurrentUser && (
          <motion.div
            animate={{ opacity: [0, 0.3, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 bg-blue-400 rounded-lg pointer-events-none"
          />
        )}
      </CardContent>
    </Card>
  );
};