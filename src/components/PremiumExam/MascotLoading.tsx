import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface MascotLoadingProps {
  questionNumber: number;
  totalQuestions: number;
  isCorrect: boolean;
}

export const MascotLoading: React.FC<MascotLoadingProps> = ({
  questionNumber,
  totalQuestions,
  isCorrect
}) => {
  const [timeLeft, setTimeLeft] = useState(5);
  const [hasPlayedBeep, setHasPlayedBeep] = useState(false);

  // Motivational quotes based on answer correctness
  const motivationalQuotes = {
    correct: [
      "Excellence is not a skill, it's an attitude. Keep up the great work!",
      "Success is the sum of small efforts repeated day in and day out.",
      "Your dedication today is building the expert you'll become tomorrow.",
      "Great job! Every correct answer is a step closer to mastery.",
      "You're thinking like a true clinician. Keep that momentum going!"
    ],
    incorrect: [
      "Every expert was once a beginner. Keep learning, keep growing!",
      "Mistakes are proof that you are trying. Excellence is a journey.",
      "The beautiful thing about learning is that no one can take it away from you.",
      "Don't watch the clock; do what it does. Keep going!",
      "Success is not final, failure is not fatal: it's the courage to continue that counts."
    ]
  };

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        // Play beep sound at 3 seconds (when timer shows 3)
        if (prev === 3 && !hasPlayedBeep) {
          playBeepSound();
          setHasPlayedBeep(true);
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [hasPlayedBeep]);

  // Play beep sound
  const playBeepSound = () => {
    try {
      const audio = new Audio('/sounds/medical/beep.mp3');
      audio.volume = 0.5;
      audio.play().catch(err => console.log('Beep sound play failed:', err));
    } catch (error) {
      console.log('Beep sound error:', error);
    }
  };

  // Get a single random motivational quote (only once)
  const [currentQuote] = useState(() => {
    const quotes = isCorrect ? motivationalQuotes.correct : motivationalQuotes.incorrect;
    return quotes[Math.floor(Math.random() * quotes.length)];
  });

  const getBackgroundGradient = () => {
    if (isCorrect) {
      return "from-green-500 via-emerald-500 to-teal-500";
    } else {
      return "from-blue-500 via-indigo-500 to-purple-500";
    }
  };

  return (
    <div className={`fixed inset-0 bg-gradient-to-br ${getBackgroundGradient()} z-50 overflow-hidden flex items-center justify-center`}>
      {/* Main Content */}
      <div className="flex flex-col items-center justify-center p-6 max-w-2xl mx-auto">
        
        {/* Countdown Timer - Prominent */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
          className="mb-8"
        >
          <motion.div
            animate={{ 
              scale: timeLeft <= 3 ? [1, 1.1, 1] : 1,
            }}
            transition={{ duration: 0.5, repeat: timeLeft <= 3 ? Infinity : 0 }}
            className="bg-white/20 backdrop-blur-sm rounded-full px-12 py-6 flex items-center justify-center"
          >
            <span className="text-white font-bold text-6xl">{timeLeft}</span>
          </motion.div>
        </motion.div>

        {/* Motivational Quote */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-center mb-8 px-4"
        >
          <motion.p
            animate={{ opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-white text-xl md:text-2xl font-medium leading-relaxed"
          >
            "{currentQuote}"
          </motion.p>
        </motion.div>

        {/* Progress Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center"
        >
          <p className="text-white/90 text-lg mb-2">
            Question {questionNumber} of {totalQuestions}
          </p>
          <div className="w-64 h-2 bg-white/20 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
              transition={{ duration: 0.8 }}
              className="h-full bg-white/80 rounded-full"
            />
          </div>
        </motion.div>

        {/* Next Question Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mt-8 text-white/70 text-sm"
        >
          Next question loading...
        </motion.div>
      </div>
    </div>
  );
};