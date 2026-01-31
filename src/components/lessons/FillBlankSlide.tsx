import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { CheckCircle, X, Lightbulb, ChevronRight, Edit } from 'lucide-react';
import { useUISounds } from '@/hooks/useUISounds';

interface FillBlankSlideProps {
  id: string;
  title: string;
  sentence: string; // Use ___ for blanks
  correctAnswers: string[]; // Accept multiple valid answers per blank
  hint?: string;
  feedback: string;
  onComplete: (correct: boolean) => void;
}

export const FillBlankSlide: React.FC<FillBlankSlideProps> = ({
  title,
  sentence,
  correctAnswers,
  hint,
  feedback,
  onComplete
}) => {
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const { playCorrectSound, playErrorSound, playClickSound } = useUISounds();

  // Parse sentence to find blanks
  const parts = sentence.split(/___+/g);
  const blankCount = parts.length - 1;

  useEffect(() => {
    // Initialize user answers array
    setUserAnswers(new Array(blankCount).fill(''));
  }, [blankCount]);

  const handleInputChange = (index: number, value: string) => {
    const newAnswers = [...userAnswers];
    newAnswers[index] = value;
    setUserAnswers(newAnswers);
  };

  const normalizeAnswer = (answer: string): string => {
    return answer.trim().toLowerCase().replace(/[.,!?;:]/g, '');
  };

  const checkAnswers = (): boolean => {
    // Check if all blanks are filled
    if (userAnswers.some(answer => !answer.trim())) {
      return false;
    }

    // Check each answer against correct answers
    for (let i = 0; i < userAnswers.length; i++) {
      const userAnswer = normalizeAnswer(userAnswers[i]);
      const correctForThisBlank = correctAnswers[i].split('|').map(normalizeAnswer);
      
      if (!correctForThisBlank.includes(userAnswer)) {
        return false;
      }
    }

    return true;
  };

  const handleSubmit = () => {
    if (userAnswers.some(answer => !answer.trim())) {
      playClickSound();
      return; // Don't submit if any blank is empty
    }

    const correct = checkAnswers();
    setIsCorrect(correct);
    setSubmitted(true);

    if (correct) {
      playCorrectSound();
    } else {
      playErrorSound();
    }
  };

  const handleContinue = () => {
    playClickSound();
    onComplete(isCorrect);
  };

  const handleTryAgain = () => {
    playClickSound();
    setSubmitted(false);
    setUserAnswers(new Array(blankCount).fill(''));
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6"
      >
        <Badge variant="outline" className="mb-3 bg-indigo-50 text-indigo-700 border-indigo-300 px-4 py-1.5">
          <Edit className="w-4 h-4 mr-1.5" />
          Fill in the Blanks
        </Badge>
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
      </motion.div>

      {/* Main Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="shadow-lg border-2 border-indigo-200 overflow-hidden">
          <CardContent className="p-6">
            {/* Instructions */}
            {!submitted && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-4 bg-blue-50 border-2 border-blue-200 rounded-xl"
              >
                <p className="text-sm text-blue-800 font-medium text-center">
                  ✏️ Fill in the blanks to complete the sentence
                </p>
              </motion.div>
            )}

            {/* Sentence with Input Fields */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className={`p-6 rounded-xl border-2 mb-6 ${
                submitted
                  ? isCorrect
                    ? 'bg-green-50 border-green-300'
                    : 'bg-red-50 border-red-300'
                  : 'bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-300'
              }`}
            >
              <div className="text-lg leading-relaxed font-medium text-gray-800 flex flex-wrap items-center gap-2">
                {parts.map((part, index) => (
                  <React.Fragment key={index}>
                    <span>{part}</span>
                    {index < blankCount && (
                      <div className="inline-block">
                        <Input
                          type="text"
                          value={userAnswers[index] || ''}
                          onChange={(e) => handleInputChange(index, e.target.value)}
                          disabled={submitted}
                          placeholder="___"
                          className={`w-32 h-10 text-center font-bold border-2 ${
                            submitted
                              ? isCorrect
                                ? 'border-green-500 bg-green-100 text-green-800'
                                : 'border-red-500 bg-red-100 text-red-800'
                              : 'border-indigo-400 bg-white focus:border-indigo-600'
                          }`}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter' && !submitted) {
                              handleSubmit();
                            }
                          }}
                        />
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </motion.div>

            {/* Hint Button (before submission) */}
            {!submitted && hint && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mb-4"
              >
                <Button
                  variant="outline"
                  onClick={() => {
                    playClickSound();
                    setShowHint(!showHint);
                  }}
                  className="w-full border-2 border-yellow-300 bg-yellow-50 hover:bg-yellow-100 text-yellow-800 font-semibold"
                >
                  <Lightbulb className="w-4 h-4 mr-2" />
                  {showHint ? 'Hide Hint' : 'Need a Hint?'}
                </Button>
                <AnimatePresence>
                  {showHint && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-3 p-4 bg-yellow-50 border-2 border-yellow-200 rounded-xl"
                    >
                      <p className="text-sm text-yellow-800 font-medium">
                        💡 {hint}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {/* Feedback (after submission) */}
            <AnimatePresence>
              {submitted && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`p-4 rounded-xl border-2 mb-4 ${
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
                        {isCorrect ? '🎉 Perfect!' : '💭 Almost there...'}
                      </p>
                      <p className={`text-sm ${
                        isCorrect ? 'text-green-700' : 'text-yellow-800'
                      }`}>
                        {feedback}
                      </p>
                      {!isCorrect && (
                        <div className="mt-3 p-3 bg-white/50 rounded-lg">
                          <p className="text-xs font-semibold text-gray-700 mb-1">
                            Correct answers:
                          </p>
                          <p className="text-sm font-mono text-gray-900">
                            {correctAnswers.map(answer => answer.split('|')[0]).join(', ')}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Action Buttons */}
            {!submitted ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Button
                  onClick={handleSubmit}
                  disabled={userAnswers.some(answer => !answer.trim())}
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white font-bold py-6 text-lg rounded-xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  size="lg"
                >
                  ✅ Check Answer
                </Button>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3"
              >
                {!isCorrect && (
                  <Button
                    onClick={handleTryAgain}
                    variant="outline"
                    className="w-full border-2 border-orange-400 bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold py-4 text-base rounded-xl"
                  >
                    🔄 Try Again
                  </Button>
                )}
                <Button
                  onClick={handleContinue}
                  className={`w-full font-bold py-6 text-lg rounded-xl shadow-lg ${
                    isCorrect
                      ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700'
                      : 'bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700'
                  } text-white`}
                  size="lg"
                >
                  Continue
                  <ChevronRight className="ml-2 w-5 h-5" />
                </Button>
              </motion.div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};
