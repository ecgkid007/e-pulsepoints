/**
 * QuizEngine Component
 * Auto-graded quiz with score tracking and heart loss logic
 */

import React, { useState } from 'react';
import { CheckCircle, XCircle, Trophy, Heart, AlertTriangle, Sparkles, ChevronRight, ChevronLeft, ShoppingBag, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUISounds } from '@/hooks/useUISounds';
import type { QuizQuestion } from '../../types/algorithmTypes';

interface QuizEngineProps {
  questions: QuizQuestion[];
  passingScore: number;
  onSubmit: (answers: number[]) => void;
  heartsAvailable: number;
  onPurchaseHearts?: () => void;
}

const QuizEngine: React.FC<QuizEngineProps> = ({ 
  questions, 
  passingScore,
  onSubmit,
  heartsAvailable,
  onPurchaseHearts
}) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>(
    new Array(questions.length).fill(null)
  );
  const [showResults, setShowResults] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Sound effects
  const { playClickSound, playCorrectSound, playErrorSound, playRewardSound } = useUISounds();

  const handleAnswerSelect = (answerIndex: number) => {
    if (submitted) return;
    
    // Play click sound
    playClickSound();
    
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestion] = answerIndex;
    setSelectedAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      playClickSound();
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      playClickSound();
    }
  };

  const handleSubmit = () => {
    // Check if all questions answered
    if (selectedAnswers.some(a => a === null)) {
      alert('Please answer all questions before submitting.');
      playErrorSound();
      return;
    }

    setSubmitted(true);
    setShowResults(true);
    onSubmit(selectedAnswers as number[]);
    
    // Play sound based on passing/failing
    const finalScore = calculateScore();
    const didPass = finalScore >= passingScore;
    if (didPass) {
      playRewardSound();
    } else {
      playErrorSound();
    }
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((question, index) => {
      const correctAnswer = question.answerIndex ?? question.correctAnswer ?? 0;
      if (selectedAnswers[index] === correctAnswer) {
        correct++;
      }
    });
    return Math.round((correct / questions.length) * 100);
  };

  const score = submitted ? calculateScore() : 0;
  const passed = score >= passingScore;
  const allAnswered = !selectedAnswers.some(a => a === null);
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  // Check if current answer is correct (for visual feedback)
  const isCurrentAnswerCorrect = (answerIndex: number) => {
    if (!submitted) return null;
    const correctAnswer = questions[currentQuestion].answerIndex ?? questions[currentQuestion].correctAnswer ?? 0;
    return answerIndex === correctAnswer;
  };

  if (heartsAvailable === 0 && !submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-red-50 to-pink-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-2xl border-[2.5px] border-red-400 p-8 max-w-md w-full"
        >
          <div className="text-center">
            {/* Mascot */}
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="w-24 h-24 mx-auto mb-4"
            >
              <img
                src="/images/mascots/heart_mascot_lost.png"
                alt="No hearts"
                className="w-full h-full object-contain drop-shadow-lg"
              />
            </motion.div>

            <Heart className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-800 mb-3">No Hearts Left!</h3>
            <p className="text-base text-gray-600 mb-2">
              You need at least 1 heart to attempt the quiz.
            </p>
            <p className="text-sm text-gray-500 mb-6">
              Hearts regenerate in 24 hours, or purchase more below.
            </p>
            
            {onPurchaseHearts && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onPurchaseHearts}
                className="w-full px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-bold text-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-200 flex items-center justify-center gap-3 shadow-lg"
              >
                <ShoppingBag className="w-6 h-6" />
                Buy 5 Hearts - ₹49
              </motion.button>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  if (showResults) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
        {/* Results Header with Mascot */}
        <div className={`relative text-white px-4 py-10 shadow-lg ${
          passed 
            ? 'bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500' 
            : 'bg-gradient-to-r from-red-500 via-rose-500 to-pink-500'
        }`}>
          {/* Mascot */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20">
            <motion.div
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 150 }}
              className="w-24 h-24"
            >
              <img 
                src={passed ? "/images/mascots/heart-mascot-celebrating.png" : "/images/mascots/heart-mascot-thinking.png"}
                alt={passed ? "Success!" : "Try again"}
                className="w-full h-full object-contain drop-shadow-2xl"
              />
            </motion.div>
          </div>

          <div className="max-w-2xl mx-auto text-center pt-20">
            {passed ? (
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", duration: 0.8, delay: 0.2 }}
              >
                <Trophy className="w-16 h-16 mx-auto mb-3" />
              </motion.div>
            ) : (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", duration: 0.5, delay: 0.2 }}
              >
                <AlertTriangle className="w-16 h-16 mx-auto mb-3" />
              </motion.div>
            )}
            
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl font-bold mb-3"
            >
              {passed ? (
                <span className="flex items-center justify-center gap-2">
                  Amazing! <Sparkles className="w-8 h-8" />
                </span>
              ) : (
                'Keep Practicing!'
              )}
            </motion.h2>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="text-5xl font-black mb-2"
            >
              {score}%
            </motion.div>
            
            <p className="text-lg opacity-90">
              Passing Score: {passingScore}%
            </p>
          </div>
        </div>

        {/* Results Content */}
        <div className="max-w-2xl mx-auto px-4 py-6">
          {passed ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white border-[2.5px] border-green-400 rounded-2xl p-6 mb-6 shadow-lg"
            >
              <div className="flex items-center justify-center gap-3 text-green-700">
                <CheckCircle className="w-8 h-8 fill-current" />
                <p className="text-xl font-bold">Quiz Passed!</p>
              </div>
              <p className="text-center text-gray-600 mt-2">
                Great job! You've mastered this material.
              </p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white border-[2.5px] border-red-400 rounded-2xl p-6 mb-6 shadow-lg"
            >
              <div className="flex items-center justify-center gap-3 text-red-700">
                <XCircle className="w-8 h-8" />
                <p className="text-xl font-bold">Keep Practicing!</p>
              </div>
              <p className="text-center text-gray-600 mt-2">
                Review the answers below and try again when ready.
              </p>
            </motion.div>
          )}

          {/* Detailed Results */}
          <div className="space-y-4">
            <h3 className="font-bold text-gray-800 text-xl mb-4">Review Your Answers</h3>
            
            {questions.map((question, qIndex) => {
              const userAnswer = selectedAnswers[qIndex];
              const correctAnswer = question.answerIndex ?? question.correctAnswer ?? 0;
              const isCorrect = userAnswer === correctAnswer;

              return (
                <motion.div
                  key={question.id || qIndex}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + qIndex * 0.1 }}
                  className={`bg-white border-[2.5px] rounded-2xl p-5 shadow-lg ${
                    isCorrect ? 'border-green-400' : 'border-red-400'
                  }`}
                >
                  <div className="flex items-start gap-3 mb-4">
                    {isCorrect ? (
                      <CheckCircle className="w-7 h-7 text-green-600 fill-current flex-shrink-0 mt-1" />
                    ) : (
                      <XCircle className="w-7 h-7 text-red-600 flex-shrink-0 mt-1" />
                    )}
                    <div className="flex-1">
                      <p className="font-bold text-gray-800 mb-3 text-lg">
                        {qIndex + 1}. {question.question}
                      </p>
                      
                      <div className="space-y-2 mb-4">
                        {question.options.map((option, optIndex) => (
                          <div
                            key={optIndex}
                            className={`p-3 rounded-xl border-2 ${
                              optIndex === correctAnswer
                                ? 'bg-green-50 border-green-400 font-bold'
                                : optIndex === userAnswer && !isCorrect
                                ? 'bg-red-50 border-red-300'
                                : 'bg-gray-50 border-gray-200'
                            }`}
                          >
                            <span className="text-sm flex items-center gap-2">
                              {String.fromCharCode(65 + optIndex)}. {option}
                              {optIndex === correctAnswer && <span className="text-green-600 text-lg">✓</span>}
                              {optIndex === userAnswer && !isCorrect && <span className="text-red-600 text-lg">✗</span>}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 border-2 border-blue-300 rounded-xl p-4">
                        <p className="text-xs font-bold text-blue-800 mb-2 uppercase tracking-wide">Explanation</p>
                        <p className="text-sm text-blue-900 leading-relaxed">{question.explanation}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      {/* Duolingo-Style Header */}
      <div className="relative bg-gradient-to-r from-[#5FC8FF] via-[#4578FF] to-[#3A54FF] text-white px-4 py-6 shadow-lg">
        {/* ECG Wave Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 1200 100" preserveAspectRatio="none">
            <path d="M0,50 L200,50 L220,20 L240,80 L260,50 L1200,50" stroke="white" strokeWidth="2" fill="none" />
          </svg>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => window.history.back()}
                className="p-2 hover:bg-white/20 rounded-xl transition-all duration-200"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <h1 className="text-2xl font-bold">Quiz Challenge</h1>
            </div>
            <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full backdrop-blur-sm">
              <Heart className="w-5 h-5 fill-current" />
              <span className="font-bold">{heartsAvailable}</span>
            </div>
          </div>

          {/* Premium Progress Bar */}
          <div className="bg-white/20 backdrop-blur-sm rounded-full h-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-yellow-300 via-yellow-400 to-amber-500 shadow-lg"
            />
          </div>
          <div className="flex items-center justify-between mt-2 text-sm">
            <span className="font-medium">Question {currentQuestion + 1} of {questions.length}</span>
            <span className="font-medium">
              {allAnswered ? (
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-4 h-4" />
                  Complete
                </span>
              ) : (
                `${selectedAnswers.filter(a => a !== null).length} / ${questions.length}`
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Question Card with Mascot */}
      <div className="max-w-2xl mx-auto px-4 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="relative"
          >
            {/* Mascot sitting on card */}
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-20">
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="w-20 h-20 relative"
              >
                <img
                  src="/images/mascots/heart_mascot_thinking.png"
                  alt="Thinking mascot"
                  className="w-full h-full object-contain drop-shadow-lg"
                />
              </motion.div>
            </div>

            {/* Question Card */}
            <motion.div
              whileHover={{ y: -2 }}
              className="bg-white rounded-2xl shadow-xl border-[2.5px] border-blue-300 overflow-visible p-6 mt-8"
            >
              <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 rounded-xl p-4 mb-4">
                <h3 className="text-lg font-bold text-gray-800 leading-relaxed">
                  {question.question}
                </h3>
              </div>

              <div className="space-y-3">
                {question.options.map((option, index) => {
                  const isSelected = selectedAnswers[currentQuestion] === index;
                  
                  return (
                    <motion.button
                      key={index}
                      onClick={() => handleAnswerSelect(index)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${
                        isSelected
                          ? 'border-blue-500 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-lg'
                          : 'border-gray-300 bg-white hover:border-blue-400 hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-200 flex-shrink-0 ${
                          isSelected
                            ? 'border-blue-600 bg-blue-600 shadow-md'
                            : 'border-gray-400'
                        }`}>
                          {isSelected && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="w-3 h-3 bg-white rounded-full"
                            />
                          )}
                        </div>
                        <span className={`text-base font-medium ${
                          isSelected ? 'text-blue-900' : 'text-gray-700'
                        }`}>
                          {String.fromCharCode(65 + index)}. {option}
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between gap-4 mt-6">
          <motion.button
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            whileHover={{ scale: currentQuestion === 0 ? 1 : 1.05 }}
            whileTap={{ scale: currentQuestion === 0 ? 1 : 0.95 }}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-base transition-all duration-200 ${
              currentQuestion === 0
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-white text-gray-700 border-2 border-gray-300 hover:border-gray-400 shadow-md hover:shadow-lg'
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Previous</span>
          </motion.button>

          {currentQuestion < questions.length - 1 ? (
            <motion.button
              onClick={handleNext}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-base bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <span>Next</span>
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          ) : (
            <motion.button
              onClick={handleSubmit}
              disabled={!allAnswered}
              whileHover={{ scale: allAnswered ? 1.05 : 1 }}
              whileTap={{ scale: allAnswered ? 0.95 : 1 }}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-base transition-all duration-200 ${
                allAnswered
                  ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 shadow-lg hover:shadow-xl'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              <Sparkles className="w-5 h-5" />
              <span>Submit Quiz</span>
            </motion.button>
          )}
        </div>

        {/* Warning Message */}
        {heartsAvailable === 1 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 bg-gradient-to-r from-yellow-50 to-orange-50 border-[2.5px] border-yellow-400 rounded-xl p-4 shadow-md"
          >
            <p className="text-sm text-yellow-900 flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 flex-shrink-0 text-yellow-600" />
              <span>
                <span className="font-bold">Last Heart!</span> Score below {passingScore}% and you'll need to purchase more hearts or wait for regeneration.
              </span>
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default QuizEngine;
