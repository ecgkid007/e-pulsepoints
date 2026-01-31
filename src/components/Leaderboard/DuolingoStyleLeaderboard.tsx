import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Medal, Star, Crown, Gift, Download, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { PremiumExamService } from '@/services/premiumExamService';
import { ExamResult } from '@/types/examTypes';
import { RankRow } from './RankRow';
import { RewardClaimButton } from './RewardClaimButton';
import { toast } from 'sonner';

interface DuolingoStyleLeaderboardProps {
  examId: string;
  onClose: () => void;
}

export const DuolingoStyleLeaderboard: React.FC<DuolingoStyleLeaderboardProps> = ({
  examId,
  onClose
}) => {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState<ExamResult[]>([]);
  const [userResult, setUserResult] = useState<ExamResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'top' | 'all'>('top');

  useEffect(() => {
    loadLeaderboard();
    loadUserResult();
  }, [examId, user]);

  const loadLeaderboard = async () => {
    try {
      const results = await PremiumExamService.getLeaderboard(examId, 100);
      setLeaderboard(results);
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
      toast.error('Failed to load leaderboard');
    }
  };

  const loadUserResult = async () => {
    if (!user?.uid) return;
    
    try {
      const result = await PremiumExamService.getUserResult(examId, user.uid);
      setUserResult(result);
    } catch (error) {
      console.error('Failed to load user result:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTopThree = () => leaderboard.slice(0, 3);
  const getRestOfLeaderboard = () => leaderboard.slice(3);

  const getUserRankDisplay = () => {
    if (!userResult) return null;
    
    const userRank = leaderboard.findIndex(result => result.uid === user?.uid) + 1;
    return userRank > 0 ? userRank : null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 flex items-center justify-center p-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-white border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500">
      {/* Header */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10 p-4 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Button
            onClick={onClose}
            variant="ghost"
            size="sm"
            className="text-white hover:bg-white/20"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Trophy className="w-6 h-6 text-yellow-400" />
              Leaderboard
            </h1>
            <p className="text-white/80 text-sm">Premium ECG Exam Rankings</p>
          </motion.div>
          
          <div className="w-20" /> {/* Spacer */}
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-6">
        {/* User's Performance Card */}
        {userResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-xl">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg"
                    >
                      {getUserRankDisplay() || '?'}
                    </motion.div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">Your Performance</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>Score: {userResult.score}/100</span>
                        <span>•</span>
                        <span>Correct: {userResult.totalCorrect}/20</span>
                      </div>
                    </div>
                  </div>
                  
                  <RewardClaimButton
                    examId={examId}
                    userRank={getUserRankDisplay() || 0}
                    score={userResult.score}
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Tab Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex gap-4 justify-center"
        >
          <Button
            onClick={() => setSelectedTab('top')}
            variant={selectedTab === 'top' ? 'default' : 'outline'}
            className={`${
              selectedTab === 'top'
                ? 'bg-white text-purple-600 shadow-lg'
                : 'bg-white/20 text-white border-white/30 hover:bg-white/30'
            }`}
          >
            <Crown className="w-4 h-4 mr-2" />
            Top 3
          </Button>
          <Button
            onClick={() => setSelectedTab('all')}
            variant={selectedTab === 'all' ? 'default' : 'outline'}
            className={`${
              selectedTab === 'all'
                ? 'bg-white text-purple-600 shadow-lg'
                : 'bg-white/20 text-white border-white/30 hover:bg-white/30'
            }`}
          >
            <Trophy className="w-4 h-4 mr-2" />
            All Rankings
          </Button>
        </motion.div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {selectedTab === 'top' ? (
            <motion.div
              key="top"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: 0.3 }}
              className="space-y-6"
            >
              {/* Podium */}
              <div className="grid grid-cols-3 gap-4 items-end justify-items-center mb-8">
                {/* 2nd Place */}
                <motion.div
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="order-1"
                >
                  {getTopThree()[1] && (
                    <div className="text-center">
                      <div className="w-20 h-24 bg-gradient-to-t from-gray-400 to-gray-300 rounded-t-lg flex items-center justify-center mb-2 relative">
                        <Medal className="w-8 h-8 text-gray-600" />
                        <div className="absolute -top-3 -right-3 w-8 h-8 bg-silver rounded-full border-4 border-white flex items-center justify-center text-white font-bold text-sm">
                          2
                        </div>
                      </div>
                      <div className="text-sm font-semibold text-white">{getTopThree()[1].score}</div>
                      <div className="text-xs text-white/80">points</div>
                    </div>
                  )}
                </motion.div>

                {/* 1st Place */}
                <motion.div
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="order-2"
                >
                  {getTopThree()[0] && (
                    <div className="text-center">
                      <motion.div
                        animate={{ y: [-5, 5, -5] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                        className="w-24 h-32 bg-gradient-to-t from-yellow-500 to-yellow-400 rounded-t-lg flex items-center justify-center mb-2 relative shadow-lg"
                      >
                        <Crown className="w-10 h-10 text-yellow-800" />
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                          className="absolute -top-4 -right-4 w-10 h-10 bg-yellow-500 rounded-full border-4 border-white flex items-center justify-center text-white font-bold"
                        >
                          1
                        </motion.div>
                        
                        {/* Sparkles */}
                        <motion.div
                          animate={{ scale: [0, 1, 0], opacity: [0, 1, 0] }}
                          transition={{ duration: 2, repeat: Infinity, delay: 0 }}
                          className="absolute -top-2 -left-2"
                        >
                          <Star className="w-4 h-4 text-yellow-300" fill="currentColor" />
                        </motion.div>
                        <motion.div
                          animate={{ scale: [0, 1, 0], opacity: [0, 1, 0] }}
                          transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                          className="absolute -bottom-2 -right-2"
                        >
                          <Star className="w-4 h-4 text-yellow-300" fill="currentColor" />
                        </motion.div>
                      </motion.div>
                      <div className="text-lg font-bold text-yellow-300">{getTopThree()[0].score}</div>
                      <div className="text-sm text-white/80">points</div>
                    </div>
                  )}
                </motion.div>

                {/* 3rd Place */}
                <motion.div
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="order-3"
                >
                  {getTopThree()[2] && (
                    <div className="text-center">
                      <div className="w-18 h-20 bg-gradient-to-t from-amber-700 to-amber-600 rounded-t-lg flex items-center justify-center mb-2 relative">
                        <Medal className="w-7 h-7 text-amber-800" />
                        <div className="absolute -top-3 -right-3 w-8 h-8 bg-amber-600 rounded-full border-4 border-white flex items-center justify-center text-white font-bold text-sm">
                          3
                        </div>
                      </div>
                      <div className="text-sm font-semibold text-white">{getTopThree()[2].score}</div>
                      <div className="text-xs text-white/80">points</div>
                    </div>
                  )}
                </motion.div>
              </div>

              {/* Top 3 Details Cards */}
              <div className="space-y-3">
                {getTopThree().map((result, index) => (
                  <motion.div
                    key={result.id}
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + index * 0.1 }}
                  >
                    <RankRow
                      result={result}
                      rank={index + 1}
                      isCurrentUser={result.uid === user?.uid}
                      showRewards={true}
                    />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="all"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: 0.3 }}
              className="space-y-3"
            >
              {leaderboard.map((result, index) => (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * (index % 10) }}
                >
                  <RankRow
                    result={result}
                    rank={index + 1}
                    isCurrentUser={result.uid === user?.uid}
                    showRewards={index < 100}
                  />
                </motion.div>
              ))}
              
              {leaderboard.length === 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12"
                >
                  <div className="text-white/60 text-lg">No results yet</div>
                  <div className="text-white/40 text-sm">Be the first to complete the exam!</div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};