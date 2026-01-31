import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Crown, Diamond, ArrowRight, Sparkles, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PremiumExamCTAProps {
  onNavigate: () => void;
  variant?: 'compact' | 'full';
  className?: string;
}

// Countdown hook for exam end date
const useExamCountdown = () => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0 });

  useEffect(() => {
    // Set exam end date (example: 15 days from now)
    const examEndDate = new Date();
    examEndDate.setDate(examEndDate.getDate() + 15);
    examEndDate.setHours(23, 59, 59, 999);

    const updateCountdown = () => {
      const now = new Date();
      const diff = examEndDate.getTime() - now.getTime();

      if (diff > 0) {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        setTimeLeft({ days, hours, minutes });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0 });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  return timeLeft;
};

export const PremiumExamCTA: React.FC<PremiumExamCTAProps> = ({ 
  onNavigate, 
  variant = 'full',
  className = '' 
}) => {
  const timeLeft = useExamCountdown();

  if (variant === 'compact') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-400 p-4 shadow-md border border-purple-200 ${className}`}
      >
        {/* LIVE Badge */}
        <div className="absolute top-3 right-3 z-20">
          <div className="bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-md">
            <div className="w-2 h-2 bg-white rounded-full"/>
            LIVE
          </div>
        </div>

        <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-white/5" />
        <div className="absolute top-0 left-0 opacity-20">
          <Crown className="w-24 h-24 text-white" />
        </div>
        
        <div className="relative z-10 space-y-3">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 backdrop-blur-lg p-2 rounded-xl">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-white font-bold text-sm sm:text-base flex items-center gap-2">
                Premium ECG Exam
                <Sparkles className="w-4 h-4 text-yellow-300" />
              </h3>
              <p className="text-white/80 text-xs">Win 5000 💎 Prize Pool</p>
            </div>
          </div>

          {/* Countdown Timer */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-2.5 border border-white/20">
            <div className="flex items-center justify-center gap-2">
              <Clock className="w-4 h-4 text-white" />
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <div className="text-center">
                  <div className="text-lg">{timeLeft.days}</div>
                  <div className="text-[10px] text-white/70">DAYS</div>
                </div>
                <div className="text-lg">:</div>
                <div className="text-center">
                  <div className="text-lg">{timeLeft.hours}</div>
                  <div className="text-[10px] text-white/70">HRS</div>
                </div>
                <div className="text-lg">:</div>
                <div className="text-center">
                  <div className="text-lg">{timeLeft.minutes}</div>
                  <div className="text-[10px] text-white/70">MIN</div>
                </div>
              </div>
            </div>
          </div>
          
          <Button 
            onClick={onNavigate}
            size="sm"
            className="w-full bg-white text-purple-600 hover:bg-white/90 font-bold shadow-sm"
          >
            <Trophy className="w-4 h-4 mr-1" />
            Enter Exam
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-6 sm:p-8 shadow-2xl ${className}`}
    >
      {/* LIVE Badge */}
      <div className="absolute top-4 right-4 z-20">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="bg-red-500 text-white text-sm font-bold px-4 py-2 rounded-full flex items-center gap-2 shadow-lg"
        >
          <motion.div
            animate={{ opacity: [1, 0.4, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-2.5 h-2.5 bg-white rounded-full"
          />
          LIVE EVENT
        </motion.div>
      </div>

      <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-white/5" />
      
      {/* Floating decorative elements */}
      <div className="absolute top-4 right-4 opacity-10">
        <Crown className="w-32 h-32 text-white" />
      </div>
      <div className="absolute bottom-4 left-4 opacity-10">
        <Diamond className="w-24 h-24 text-white" />
      </div>
      
      <div className="relative z-10">
        <div className="flex items-start gap-4 mb-4">
          <div className="bg-white/20 backdrop-blur-lg p-3 rounded-2xl">
            <Trophy className="w-8 h-8 text-white" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-white">Premium ECG Exam</h2>
              <Sparkles className="w-6 h-6 text-yellow-300" />
            </div>
            <p className="text-white/90 text-sm sm:text-base mb-4">
              Win 5000 💎 Prize Pool • Limited Time Event
            </p>
            
            {/* Countdown Timer */}
            <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 mb-6 border border-white/20">
              <div className="flex items-center justify-center gap-4">
                <Clock className="w-5 h-5 text-white" />
                <div className="flex items-center gap-3 text-white font-bold">
                  <div className="text-center">
                    <div className="text-3xl">{timeLeft.days}</div>
                    <div className="text-xs text-white/70">DAYS</div>
                  </div>
                  <div className="text-2xl">:</div>
                  <div className="text-center">
                    <div className="text-3xl">{timeLeft.hours}</div>
                    <div className="text-xs text-white/70">HOURS</div>
                  </div>
                  <div className="text-2xl">:</div>
                  <div className="text-center">
                    <div className="text-3xl">{timeLeft.minutes}</div>
                    <div className="text-xs text-white/70">MIN</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
                <div className="text-2xl font-bold text-white">50</div>
                <div className="text-xs text-white/80">Questions</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
                <div className="text-2xl font-bold text-white">100 💎</div>
                <div className="text-xs text-white/80">Entry Cost</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
                <div className="text-2xl font-bold text-white">5000 💎</div>
                <div className="text-xs text-white/80">Prize Pool</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
                <div className="text-2xl font-bold text-white">🏆</div>
                <div className="text-xs text-white/80">Certificate</div>
              </div>
            </div>
          </div>
        </div>
        
        <Button 
          onClick={onNavigate}
          size="lg"
          className="w-full bg-white text-purple-600 hover:bg-white/90 font-bold text-lg shadow-xl"
        >
          <Trophy className="w-5 h-5 mr-2" />
          Enter Premium Exam
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
      </div>
    </motion.div>
  );
};

export default PremiumExamCTA;
