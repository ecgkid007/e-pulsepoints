import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, X, Zap, Target, ChevronRight } from 'lucide-react';
import { useUISounds } from '@/hooks/useUISounds';

interface MiniQuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  xpReward: number;
}

interface MiniQuizSlideProps {
  id: string;
  title?: string;
  subtitle?: string;
  questions: MiniQuizQuestion[];
  onComplete: (correct: number, total: number, xpEarned: number) => void;
  onHeartLost?: () => void;
}

export const MiniQuizSlide: React.FC<MiniQuizSlideProps> = ({
  title = 'Quick Check! 🎯',
  subtitle,
  questions,
  onComplete,
  onHeartLost
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalXP, setTotalXP] = useState(0);
  const { playCorrectSound, playErrorSound, playClickSound } = useUISounds();

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  const handleAnswerSelect = (answer: string) => {
    if (showResult) return;
    
    playClickSound();
    setSelectedAnswer(answer);
    
    const correct = answer === currentQuestion.correctAnswer;
    setIsCorrect(correct);
    setShowResult(true);
    
    if (correct) {
      playCorrectSound();
      setCorrectCount(prev => prev + 1);
      setTotalXP(prev => prev + currentQuestion.xpReward);
    } else {
      playErrorSound();
      // Deduct heart for wrong answer
      if (onHeartLost) {
        onHeartLost();
      }
    }
  };

  const handleNext = () => {
    playClickSound();
    
    if (isLastQuestion) {
      // Quiz complete
      onComplete(correctCount, questions.length, totalXP);
    } else {
      // Next question
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setShowResult(false);
      setIsCorrect(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6"
      >
        <Badge variant="outline" className="mb-3 bg-purple-50 text-purple-700 border-purple-300 px-4 py-1.5">
          <Target className="w-4 h-4 mr-1.5" />
          Mini Quiz {currentQuestionIndex + 1}/{questions.length}
        </Badge>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">{title}</h2>
        {subtitle && <p className="text-sm text-gray-600">{subtitle}</p>}
      </motion.div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestionIndex}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="shadow-lg border-2 border-purple-200 overflow-hidden mb-6">
            <CardContent className="p-6">
              {/* Question */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
              >
                <p className="text-lg font-semibold text-gray-800 leading-relaxed">
                  {currentQuestion.question}
                </p>
              </motion.div>

              {/* Options */}
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => {
                  const isSelected = selectedAnswer === option;
                  const isCorrectOption = option === currentQuestion.correctAnswer;
                  const showCorrect = showResult && isCorrectOption;
                  const showWrong = showResult && isSelected && !isCorrect;

                  return (
                    <motion.button
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * index }}
                      onClick={() => handleAnswerSelect(option)}
                      disabled={showResult}
                      whileHover={!showResult ? { scale: 1.02, x: 4 } : {}}
                      whileTap={!showResult ? { scale: 0.98 } : {}}
                      className={`w-full p-4 rounded-xl border-2 text-left font-medium transition-all ${
                        showCorrect
                          ? 'bg-green-50 border-green-500 text-green-800'
                          : showWrong
                          ? 'bg-red-50 border-red-500 text-red-800'
                          : isSelected
                          ? 'bg-purple-50 border-purple-400 text-purple-900'
                          : 'bg-white border-gray-200 text-gray-700 hover:border-purple-300 hover:bg-purple-50'
                      } ${showResult ? 'cursor-default' : 'cursor-pointer'}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex-1">{option}</span>
                        {showCorrect && (
                          <CheckCircle className="w-5 h-5 text-green-600 ml-2" />
                        )}
                        {showWrong && (
                          <X className="w-5 h-5 text-red-600 ml-2" />
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Explanation (shown after answer) */}
              <AnimatePresence>
                {showResult && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`mt-4 p-4 rounded-xl border-2 ${
                      isCorrect
                        ? 'bg-green-50 border-green-300'
                        : 'bg-yellow-50 border-yellow-300'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                        isCorrect ? 'bg-green-500' : 'bg-yellow-500'
                      }`}>
                        {isCorrect ? (
                          <CheckCircle className="w-5 h-5 text-white" />
                        ) : (
                          <X className="w-5 h-5 text-white" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className={`font-bold mb-1 ${
                          isCorrect ? 'text-green-800' : 'text-yellow-900'
                        }`}>
                          {isCorrect ? '🎉 Correct!' : '💡 Not quite...'}
                        </p>
                        <p className={`text-sm ${
                          isCorrect ? 'text-green-700' : 'text-yellow-800'
                        }`}>
                          {currentQuestion.explanation}
                        </p>
                        {isCorrect && (
                          <div className="flex items-center gap-2 mt-2">
                            <Zap className="w-4 h-4 text-yellow-500" />
                            <span className="text-sm font-bold text-yellow-600">
                              +{currentQuestion.xpReward} XP
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>

          {/* Continue Button */}
          <AnimatePresence>
            {showResult && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
              >
                <Button
                  onClick={handleNext}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-6 text-lg rounded-xl shadow-lg"
                  size="lg"
                >
                  {isLastQuestion ? (
                    <>
                      ✅ Complete Quiz
                      <ChevronRight className="ml-2 w-5 h-5" />
                    </>
                  ) : (
                    <>
                      Next Question
                      <ChevronRight className="ml-2 w-5 h-5" />
                    </>
                  )}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
