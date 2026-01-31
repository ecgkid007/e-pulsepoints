import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X } from 'lucide-react';
import MascotBubble from './MascotBubble';

interface QuizOptionsProps {
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
  imageUrl?: string;
  hint?: string;
  onAnswer: (isCorrect: boolean, selectedIndex: number) => void;
  onContinue?: () => void;
  onImageZoom?: () => void;
  className?: string;
}

/**
 * QuizOptions - Large pill-style quiz buttons with feedback
 * Shows immediate feedback with green/red gradients
 * Includes shake animation for incorrect answers
 * Preserves analytics and XP/heart logic from parent
 */
export const QuizOptions: React.FC<QuizOptionsProps> = ({
  question,
  options,
  correctIndex,
  explanation,
  imageUrl,
  hint,
  onAnswer,
  onContinue,
  onImageZoom,
  className = '',
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const handleSelect = (index: number) => {
    if (showResult) return; // Prevent re-selection after answer
    setSelectedIndex(index);
  };

  const handleSubmit = () => {
    if (selectedIndex === null) return;

    const correct = selectedIndex === correctIndex;
    setIsCorrect(correct);
    setShowResult(true);

    // Call parent handler for analytics, XP, hearts
    onAnswer(correct, selectedIndex);
  };

  const handleContinue = () => {
    onContinue?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!showResult) {
        handleSelect(index);
      }
    }
  };

  return (
    <div className={`w-full max-w-2xl mx-auto ${className}`}>
      {/* Question */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h3 className="text-lg md:text-xl font-bold text-gray-800 text-center leading-tight mb-3">
          {question}
        </h3>

        {/* Mascot bubble with optional hint and image */}
        {!showResult && (
          <MascotBubble
            message={hint || "Think carefully and choose the right answer! 🤔"}
            type="thinking"
            position="left"
            className="mt-4"
            imageUrl={imageUrl}
            onImageZoom={onImageZoom}
          />
        )}
      </motion.div>

      {/* Options */}
      <div className="space-y-3 mb-6" data-quiz-options>
        {options.map((option, index) => {
          const isSelected = selectedIndex === index;
          const isAnswered = showResult;
          const isCorrectOption = index === correctIndex;
          const showCorrect = isAnswered && isCorrectOption;
          const showIncorrect = isAnswered && isSelected && !isCorrect;

          return (
            <motion.button
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={!isAnswered ? { scale: 1.02 } : {}}
              whileTap={!isAnswered ? { scale: 0.98 } : {}}
              onClick={() => handleSelect(index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              disabled={isAnswered}
              className={`
                w-full text-left px-6 py-4 rounded-2xl font-semibold text-base md:text-lg
                transition-all duration-200 border-4
                ${
                  !isAnswered
                    ? isSelected
                      ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-500 text-blue-900'
                      : 'bg-gradient-to-br from-white to-gray-50 border-gray-300 text-gray-800 hover:border-indigo-400 hover:from-indigo-50 hover:to-indigo-100'
                    : ''
                }
                ${showCorrect ? 'bg-gradient-to-br from-green-500 to-emerald-600 border-green-600 text-white' : ''}
                ${showIncorrect ? 'bg-gradient-to-br from-red-500 to-pink-600 border-red-600 text-white animate-shake' : ''}
                ${isAnswered && !isCorrectOption && !isSelected ? 'opacity-50' : ''}
                disabled:cursor-not-allowed
                focus:outline-none focus:ring-4 focus:ring-indigo-300
              `}
              style={{
                boxShadow: isSelected && !isAnswered
                  ? '0 8px 20px -3px rgba(79, 70, 229, 0.5), inset 0 -4px 8px rgba(0, 0, 0, 0.1)'
                  : !isAnswered
                  ? '0 4px 12px -2px rgba(0, 0, 0, 0.15), inset 0 -3px 6px rgba(0, 0, 0, 0.08)'
                  : showCorrect || showIncorrect
                  ? '0 10px 30px -5px rgba(0, 0, 0, 0.3), inset 0 -5px 10px rgba(0, 0, 0, 0.15)'
                  : undefined,
              }}
            >
              <div className="flex items-center justify-between">
                <span className="flex-1">{option}</span>

                {/* Check/X icon after answer */}
                <AnimatePresence>
                  {showCorrect && (
                    <motion.div
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 200 }}
                    >
                      <Check className="w-6 h-6 ml-3" strokeWidth={3} />
                    </motion.div>
                  )}
                  {showIncorrect && (
                    <motion.div
                      initial={{ scale: 0, rotate: 180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 200 }}
                    >
                      <X className="w-6 h-6 ml-3" strokeWidth={3} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Check Answer button */}
      <AnimatePresence>
        {selectedIndex !== null && !showResult && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            onClick={handleSubmit}
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold text-lg py-4 px-8 rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 active:scale-95 transition-all"
          >
            Check Answer
          </motion.button>
        )}
      </AnimatePresence>

      {/* Feedback hidden - handled by parent popup */}
    </div>
  );
};

export default QuizOptions;
