import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import MascotBubble from './MascotBubble';

export interface FlashcardData {
  icon?: string;
  question: string;
  answer: string;
  category?: 'concept' | 'terminology' | 'anatomy' | 'physiology' | 'clinical' | 'procedure';
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  imageUrl?: string;
  hint?: string;
}

interface FlippableFlashcardProps {
  flashcard: FlashcardData;
  onFlip?: () => void;
  onContinue?: () => void;
  showContinue?: boolean;
  className?: string;
}

/**
 * FlippableFlashcard - 3D flip animation flashcard
 * Front shows question with "Tap to reveal"
 * Back shows answer with explanation and Continue button
 * Supports keyboard navigation (Enter/Space to flip)
 */
export const FlippableFlashcard: React.FC<FlippableFlashcardProps> = ({
  flashcard,
  onFlip,
  onContinue,
  showContinue = true,
  className = '',
}) => {
  const [isFlipped, setIsFlipped] = useState(false);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
    onFlip?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleFlip();
    }
  };

  // Using consistent app gradient throughout
  const gradientClass = 'from-indigo-500 to-purple-600';

  return (
    <div className={`w-full max-w-2xl mx-auto ${className}`}>
      {/* Flashcard container with 3D perspective */}
      <div
        className="relative w-full cursor-pointer"
        style={{ perspective: '1000px', minHeight: '400px' }}
        onClick={handleFlip}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="button"
        aria-label={isFlipped ? 'Show question' : 'Reveal answer'}
      >
        <motion.div
          className="relative w-full h-full"
          style={{ transformStyle: 'preserve-3d' }}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, type: 'spring', stiffness: 100 }}
        >
          {/* Front of card */}
          <div
            className="absolute inset-0 w-full"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
          >
            <motion.div
              className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl shadow-xl p-6 md:p-8 border-2 border-white/10 min-h-[320px] flex flex-col items-center justify-center"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              {/* Icon */}
              {flashcard.icon && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                  className="text-5xl md:text-6xl mb-4"
                >
                  {flashcard.icon}
                </motion.div>
              )}

              {/* Question */}
              <h3 className="text-lg md:text-xl font-bold text-white text-center mb-4 leading-snug">
                {flashcard.question}
              </h3>

              {/* Optional image */}
              {flashcard.imageUrl && (
                <div className="mb-6 rounded-2xl overflow-hidden shadow-lg">
                  <img
                    src={flashcard.imageUrl}
                    alt="Flashcard visual"
                    className="max-w-full h-auto max-h-48 object-contain"
                  />
                </div>
              )}

              {/* Difficulty badge */}
              {flashcard.difficulty && (
                <div className="mb-4">
                  <span className="inline-block bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-white font-semibold text-sm border border-white/30">
                    {flashcard.difficulty.charAt(0).toUpperCase() +
                      flashcard.difficulty.slice(1)}
                  </span>
                </div>
              )}

              {/* Tap to reveal */}
              <motion.div
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                className="flex items-center gap-2 bg-white/30 backdrop-blur-sm px-6 py-3 rounded-full border-2 border-white/50 shadow-lg"
              >
                <RotateCcw className="w-5 h-5 text-white" />
                <span className="text-white font-bold text-lg">Tap to reveal</span>
              </motion.div>
            </motion.div>
          </div>

          {/* Back of card */}
          <div
            className="absolute inset-0 w-full"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <motion.div
              className="bg-white rounded-3xl shadow-xl p-6 md:p-8 border-2 border-gray-200 min-h-[320px] flex flex-col"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              {/* Icon */}
              {flashcard.icon && (
                <div className="text-4xl md:text-5xl mb-3 text-center">
                  {flashcard.icon}
                </div>
              )}

              {/* Answer header */}
              <div className="text-center mb-4">
                <span className="inline-block bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-3 py-1.5 rounded-full font-bold text-xs mb-3">
                  Answer
                </span>
              </div>

              {/* Answer text */}
              <div className="flex-1">
                <p className="text-base md:text-lg font-bold text-gray-800 text-center mb-4 leading-relaxed">
                  {flashcard.answer}
                </p>

                {/* Optional hint/explanation */}
                {flashcard.hint && (
                  <div className="mt-4">
                    <MascotBubble
                      message={flashcard.hint}
                      type="thinking"
                      position="left"
                    />
                  </div>
                )}
              </div>

              {/* Tap to see question again */}
              <motion.div
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="flex items-center justify-center gap-2 text-gray-500 font-medium mt-6"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="text-sm">Tap to see question</span>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Continue button (only on back side) */}
      <AnimatePresence>
        {isFlipped && showContinue && onContinue && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ delay: 0.3 }}
            className="mt-6"
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                onContinue();
              }}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold text-lg py-4 px-8 rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all"
            >
              Continue
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FlippableFlashcard;
