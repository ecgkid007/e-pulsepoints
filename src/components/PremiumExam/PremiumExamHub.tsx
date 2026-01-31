import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExamStartScreen } from './ExamStartScreen';
import { FullscreenExam } from './FullscreenExam';
import { DuolingoStyleLeaderboard } from '../Leaderboard/DuolingoStyleLeaderboard';

type ExamState = 'start' | 'exam' | 'leaderboard' | 'closed';

interface PremiumExamHubProps {
  onClose: () => void;
  onShowLogin?: () => void;
}

export const PremiumExamHub: React.FC<PremiumExamHubProps> = ({ onClose, onShowLogin }) => {
  const [examState, setExamState] = useState<ExamState>('start');
  const [finalScore, setFinalScore] = useState<number>(0);
  
  // For demo, using a fixed exam ID - in real app, this would come from Firebase
  const CURRENT_EXAM_ID = 'premium-ecg-exam-2025-01';

  const handleStartExam = () => {
    setExamState('exam');
  };

  const handleExamComplete = (score: number) => {
    setFinalScore(score);
    setExamState('leaderboard');
  };

  const handleExamExit = () => {
    setExamState('start');
  };

  const handleViewLeaderboard = () => {
    setExamState('leaderboard');
  };

  const handleCloseAll = () => {
    console.log('🚪 PremiumExamHub handleCloseAll called');
    console.trace('Close was triggered from:');
    setExamState('closed');
    onClose();
  };

  console.log('🎓 PremiumExamHub rendering, examState:', examState);

  return (
    <div className="fixed inset-0 z-[9999]">
      <AnimatePresence mode="wait">
        {examState === 'start' && (
          <motion.div
            key="start"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0"
          >
            <ExamStartScreen
              onStartExam={handleStartExam}
              onClose={handleCloseAll}
              onShowLogin={onShowLogin}
            />
          </motion.div>
        )}

        {examState === 'exam' && (
          <motion.div
            key="exam"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0"
          >
            <FullscreenExam
              examId={CURRENT_EXAM_ID}
              onComplete={handleExamComplete}
              onExit={handleCloseAll}
            />
          </motion.div>
        )}

        {examState === 'leaderboard' && (
          <motion.div
            key="leaderboard"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0"
          >
            <DuolingoStyleLeaderboard
              examId={CURRENT_EXAM_ID}
              onClose={handleCloseAll}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};