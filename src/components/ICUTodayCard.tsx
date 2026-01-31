import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lock, Sparkles, CheckCircle, ChevronRight, Crown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { icuProcedureService, ICUProcedureProgress } from '@/services/icuProcedureService';

// ICU Procedure metadata
const ICU_PROCEDURES = [
  { id: 1, name: "Central Line Insertion", category: "Vascular Access", difficulty: "Beginner", image: "/images/icu-procedure-cover/right-ijv-central-line.jpg" },
  { id: 2, name: "Arterial Line Placement", category: "Vascular Access", difficulty: "Intermediate", image: "/images/icu-procedure-cover/arterial-line.jpg" },
  { id: 3, name: "Intubation Procedure", category: "Airway", difficulty: "Advanced", image: "/images/icu-procedure-cover/rapid-sequence-intubation.jpg" },
  { id: 4, name: "Chest Tube Insertion", category: "Thoracic", difficulty: "Advanced", image: "/images/icu-procedure-cover/needle-decompression.jpg" },
  { id: 5, name: "Lumbar Puncture", category: "Neurologic", difficulty: "Intermediate", image: "/images/icu-procedure-cover/lumbar-puncture.jpg" },
  { id: 6, name: "Advanced Intubation", category: "Airway", difficulty: "Advanced", image: "/images/icu-procedure-cover/5-types-of-intubation.jpg" },
  { id: 7, name: "Paracentesis", category: "Abdominal", difficulty: "Intermediate", image: "/images/icu-procedure-cover/abdomninocentesis.jpg" },
  { id: 8, name: "Thoracentesis", category: "Thoracic", difficulty: "Intermediate", image: "/images/icu-procedure-cover/plural-tapping.jpg" },
  { id: 9, name: "Pericardiocentesis", category: "Cardiac", difficulty: "Advanced", image: "/images/icu-procedure-cover/pericardiocentesis.jpg" },
  { id: 10, name: "Central Line Mastery", category: "Vascular Access", difficulty: "Advanced", image: "/images/icu-procedure-cover/3-methods-central-lines.jpg" },
  { id: 11, name: "Defibrillation & Cardioversion", category: "Cardiac", difficulty: "Advanced", image: "/images/icu-procedure-cover/defibrillation-cardioversion.jpg" },
  { id: 12, name: "Ryles Tube Insertion", category: "GI Access", difficulty: "Beginner", image: "/images/icu-procedure-cover/ryles-tube-insertion.jpg" },
  { id: 13, name: "STEMI Recognition", category: "Cardiac", difficulty: "Intermediate", image: "/images/icu-procedure-cover/st-elevation-in-mi.jpg" }
];

interface ICUTodayCardProps {
  onNavigate?: (tab: string) => void;
  onShowLogin?: () => void;
}

export const ICUTodayCard: React.FC<ICUTodayCardProps> = ({ onNavigate, onShowLogin }) => {
  const { user } = useAuth();
  const [progress, setProgress] = useState<ICUProcedureProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentDay, setCurrentDay] = useState(1);

  useEffect(() => {
    const loadProgress = async () => {
      if (!user?.uid) {
        setLoading(false);
        return;
      }

      try {
        const icuProgress = await icuProcedureService.getUserProgress(user.uid);
        setProgress(icuProgress);
        
        // Calculate current day (1-based index)
        const completedCount = icuProgress.completedProcedures.length;
        const nextDay = Math.min(completedCount + 1, 13);
        setCurrentDay(nextDay);
      } catch (error) {
        console.error('Error loading ICU progress:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProgress();
  }, [user?.uid]);

  // Determine card state
  const getTodayProcedure = () => {
    if (!progress) return null;
    
    // If all unlocked, show next incomplete or first
    if (progress.hasAllUnlocked) {
      const nextIncomplete = ICU_PROCEDURES.find(p => !progress.completedProcedures.includes(p.id));
      return nextIncomplete || ICU_PROCEDURES[0];
    }

    return ICU_PROCEDURES.find(p => p.id === currentDay) || ICU_PROCEDURES[0];
  };

  const getCardState = () => {
    if (!progress) return 'locked';
    
    const todayProc = getTodayProcedure();
    if (!todayProc) return 'locked';

    if (progress.hasAllUnlocked) return 'available';
    if (progress.completedProcedures.includes(todayProc.id)) return 'completed';
    if (progress.unlockedProcedures.includes(todayProc.id)) return 'available';
    
    return 'locked';
  };

  const handleCardClick = () => {
    if (!user?.uid) {
      onShowLogin?.();
      return;
    }
    
    onNavigate?.('icu-mode');
  };

  // Loading state
  if (loading) {
    return (
      <div className="px-4 mt-4">
        <Card className="h-[200px] animate-pulse bg-gradient-to-br from-slate-100 to-slate-200 border-none overflow-hidden">
          <div className="p-6 flex items-center justify-between h-full">
            <div className="flex-1 space-y-3">
              <div className="h-3 bg-slate-300 rounded w-32"></div>
              <div className="h-6 bg-slate-300 rounded w-48"></div>
              <div className="h-4 bg-slate-300 rounded w-40"></div>
            </div>
            <div className="w-24 h-24 bg-slate-300 rounded-xl"></div>
          </div>
        </Card>
      </div>
    );
  }

  const todayProc = getTodayProcedure();
  if (!todayProc) return null;

  const cardState = getCardState();
  const isAvailable = cardState === 'available';
  const isCompleted = cardState === 'completed';
  const isLocked = cardState === 'locked';

  // Difficulty colors
  const difficultyColors = {
    Beginner: 'bg-green-100 text-green-700 border-green-300',
    Intermediate: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    Advanced: 'bg-red-100 text-red-700 border-red-300'
  };

  return (
    <div className="px-4 mt-2">
      <Card 
        className={cn(
          "relative h-[200px] overflow-hidden border-none cursor-pointer transition-all duration-300",
          "bg-gradient-to-br shadow-lg",
          isAvailable && "from-teal-50 via-blue-50 to-purple-50 hover:shadow-xl hover:scale-[1.01]",
          isCompleted && "from-green-50 via-emerald-50 to-teal-50 hover:shadow-xl",
          isLocked && "from-slate-100 via-gray-100 to-slate-200"
        )}
        onClick={handleCardClick}
      >
        {/* Animated gradient overlay for available state */}
        {isAvailable && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer pointer-events-none"></div>
        )}

        <div className="relative p-6 h-full flex flex-col">
          {/* Top section */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              {/* Label */}
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className={cn(
                  "w-4 h-4",
                  isAvailable && "text-teal-600",
                  isCompleted && "text-green-600",
                  isLocked && "text-gray-400"
                )} />
                <p className={cn(
                  "text-xs font-semibold tracking-wide uppercase",
                  isAvailable && "text-teal-700",
                  isCompleted && "text-green-700",
                  isLocked && "text-gray-500"
                )}>
                  ICU Mode · Today's Focus
                </p>
              </div>

              {/* Title */}
              <h3 className={cn(
                "text-2xl font-bold mb-2 leading-tight",
                isAvailable && "text-gray-900",
                isCompleted && "text-gray-800",
                isLocked && "text-gray-600"
              )}>
                {todayProc.name}
              </h3>

              {/* Tags */}
              <div className="flex items-center gap-2 flex-wrap mb-3">
                <Badge 
                  variant="outline" 
                  className="text-xs font-medium border px-2 py-0.5 bg-white/60 backdrop-blur-sm"
                >
                  {todayProc.category}
                </Badge>
                <Badge 
                  variant="outline" 
                  className={cn("text-xs font-medium border px-2 py-0.5", difficultyColors[todayProc.difficulty])}
                >
                  {todayProc.difficulty}
                </Badge>
              </div>

              {/* Subtitle */}
              <p className={cn(
                "text-sm flex items-center gap-2",
                isAvailable && "text-gray-700",
                isCompleted && "text-gray-600",
                isLocked && "text-gray-500"
              )}>
                <span>One procedure a day</span>
                <span className="text-gray-400">·</span>
                <span>15–20 min</span>
              </p>
            </div>

            {/* Right side: Badge + Image */}
            <div className="flex flex-col items-end gap-2 ml-4">
              {/* Day Badge */}
              <Badge 
                className={cn(
                  "text-xs font-bold px-3 py-1",
                  isAvailable && "bg-teal-600 text-white",
                  isCompleted && "bg-green-600 text-white",
                  isLocked && "bg-gray-400 text-white"
                )}
              >
                DAY {currentDay}
              </Badge>

              {/* Procedure Image */}
              <div className={cn(
                "relative w-20 h-20 rounded-xl overflow-hidden shadow-sm ring-1",
                isAvailable && "ring-teal-300",
                isCompleted && "ring-green-300",
                isLocked && "ring-gray-300"
              )}>
                {/* White overlay for clinical feel */}
                <div className="absolute inset-0 bg-white/15 z-10"></div>
                <img 
                  src={todayProc.image} 
                  alt={todayProc.name}
                  className={cn(
                    "w-full h-full object-cover",
                    isLocked && "blur-sm opacity-50",
                    isAvailable && "opacity-90",
                    isCompleted && "opacity-85"
                  )}
                />
              </div>
            </div>
          </div>

          {/* Bottom CTA Button */}
          <Button
            className={cn(
              "w-full h-11 text-sm font-semibold rounded-xl transition-all shadow-sm mt-auto",
              isAvailable && "bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-700 hover:to-blue-700 text-white",
              isCompleted && "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white",
              isLocked && "bg-gray-300 text-gray-600 cursor-not-allowed hover:bg-gray-300"
            )}
            disabled={isLocked && !user?.uid}
          >
            {!user?.uid ? (
              <span className="flex items-center gap-2">
                <Crown className="w-5 h-5" />
                Sign In to Start ICU Mode
              </span>
            ) : isAvailable ? (
              <span className="flex items-center gap-2">
                Start ICU Mode
                <ChevronRight className="w-5 h-5" />
              </span>
            ) : isCompleted ? (
              <span className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Review Procedure
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Lock className="w-5 h-5" />
                Unlocks Tomorrow
              </span>
            )}
          </Button>
        </div>
      </Card>

      {/* Shimmer animation CSS */}
      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-shimmer {
          animation: shimmer 3s infinite;
        }
      `}</style>
    </div>
  );
};
