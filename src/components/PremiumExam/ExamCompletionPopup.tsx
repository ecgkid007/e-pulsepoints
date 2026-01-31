import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Star, Award, ArrowRight, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface ExamCompletionPopupProps {
  score: number;
  totalQuestions: number;
  onViewLeaderboard: () => void;
  onClose: () => void;
}

export const ExamCompletionPopup: React.FC<ExamCompletionPopupProps> = ({
  score,
  totalQuestions,
  onViewLeaderboard,
  onClose
}) => {
  const percentage = (score / 100) * 100;
  const correctAnswers = score / 5; // 5 points per question

  const getPerformanceMessage = () => {
    if (percentage >= 90) return { text: "🏆 Outstanding Performance!", color: "text-yellow-600" };
    if (percentage >= 80) return { text: "🎉 Excellent Work!", color: "text-green-600" };
    if (percentage >= 70) return { text: "👏 Great Job!", color: "text-blue-600" };
    if (percentage >= 60) return { text: "💪 Good Effort!", color: "text-purple-600" };
    return { text: "📚 Keep Learning!", color: "text-indigo-600" };
  };

  const getMascotImage = () => {
    if (percentage >= 80) return "/images/mascots/Dr. pulse_won.png";
    if (percentage >= 60) return "/images/mascots/Dr. Pulse_teaching.png";
    return "/images/mascots/Dr. pulse_thinking.png";
  };

  const getGradient = () => {
    if (percentage >= 80) return "from-yellow-400 via-orange-400 to-red-400";
    if (percentage >= 60) return "from-green-400 via-blue-400 to-purple-400";
    return "from-blue-400 via-purple-400 to-indigo-400";
  };

  const performanceMessage = getPerformanceMessage();

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ 
          type: "spring",
          stiffness: 200,
          damping: 20,
          duration: 0.6 
        }}
        className="w-full max-w-md"
      >
        <Card className="bg-white border-0 shadow-2xl overflow-hidden">
          {/* Header with gradient */}
          <div className={`bg-gradient-to-r ${getGradient()} p-6 text-center relative overflow-hidden`}>
            {/* Floating decorations */}
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ y: 100, opacity: 0, scale: 0 }}
                  animate={{ 
                    y: [-20, -100, -120],
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0.5],
                    rotate: [0, 360]
                  }}
                  transition={{
                    duration: 3,
                    delay: i * 0.2,
                    repeat: Infinity,
                    ease: "easeOut"
                  }}
                  className="absolute text-white/30"
                  style={{
                    left: `${15 + i * 15}%`,
                    top: '80%'
                  }}
                >
                  {i % 3 === 0 && <Star className="w-4 h-4" fill="currentColor" />}
                  {i % 3 === 1 && <Trophy className="w-4 h-4" />}
                  {i % 3 === 2 && <Award className="w-4 h-4" />}
                </motion.div>
              ))}
            </div>

            {/* Mascot */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 150 }}
            >
              <motion.img
                animate={{ 
                  y: [-5, 5, -5],
                  rotate: [-3, 3, -3]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                src={getMascotImage()}
                alt="Dr. Pulse"
                className="w-20 h-20 mx-auto mb-4"
              />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-2xl font-bold text-white mb-2"
            >
              Exam Completed!
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className={`text-lg font-semibold ${performanceMessage.color} bg-white px-3 py-1 rounded-full inline-block`}
            >
              {performanceMessage.text}
            </motion.p>
          </div>

          <CardContent className="p-6">
            {/* Score Display */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="text-center mb-6"
            >
              {/* Main Score */}
              <div className="mb-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.7, type: "spring", stiffness: 200 }}
                  className="inline-flex items-baseline gap-2 bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-4 rounded-2xl"
                >
                  <motion.span
                    animate={{ color: ["#3B82F6", "#8B5CF6", "#3B82F6"] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-5xl font-bold"
                  >
                    {score}
                  </motion.span>
                  <span className="text-2xl text-gray-600 font-medium">/100</span>
                </motion.div>
              </div>

              {/* Detailed Stats */}
              <div className="grid grid-cols-2 gap-4 text-center">
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.8 }}
                  className="bg-green-50 p-3 rounded-xl"
                >
                  <div className="text-2xl font-bold text-green-600">{correctAnswers}</div>
                  <div className="text-xs text-green-700">Correct Answers</div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.9 }}
                  className="bg-blue-50 p-3 rounded-xl"
                >
                  <div className="text-2xl font-bold text-blue-600">{percentage.toFixed(1)}%</div>
                  <div className="text-xs text-blue-700">Accuracy</div>
                </motion.div>
              </div>
            </motion.div>

            {/* Progress Bar */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.0 }}
              className="mb-6"
            >
              <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                <span>Performance</span>
                <span>{percentage.toFixed(1)}%</span>
              </div>
              <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ delay: 1.1, duration: 1.5, ease: "easeOut" }}
                  className={`h-full bg-gradient-to-r ${getGradient()} relative`}
                >
                  <motion.div
                    animate={{ x: [0, 10, 0] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="absolute inset-0 bg-white/30"
                  />
                </motion.div>
              </div>
            </motion.div>

            {/* Motivational Message */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 }}
              className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-xl mb-6 text-center"
            >
              <h3 className="font-semibold text-gray-800 mb-1">🎯 Next Steps</h3>
              <p className="text-sm text-gray-600">
                {percentage >= 80 
                  ? "Amazing work! Check your ranking on the leaderboard and claim your rewards!"
                  : percentage >= 60
                  ? "Great effort! View the leaderboard to see how you compare with other candidates."
                  : "Keep practicing! Every expert was once a beginner. Check the leaderboard for inspiration!"
                }
              </p>
            </motion.div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.3 }}
              >
                <Button
                  onClick={onViewLeaderboard}
                  className="w-full h-12 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold text-lg shadow-lg group"
                >
                  <Trophy className="w-5 h-5 mr-2 group-hover:animate-bounce" />
                  View Leaderboard
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.4 }}
              >
                <Button
                  onClick={onClose}
                  variant="outline"
                  className="w-full h-10 group"
                >
                  <Home className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              </motion.div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};