import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Lock, 
  Calendar,
  Award,
  ArrowLeft,
  ArrowRight,
  Target,
  Clock,
  Zap,
  Star,
  Crown,
  Unlock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ICUProcedureUnlockModal } from '@/components/ICUProcedureUnlockModal';
import { useAuth } from '@/hooks/useAuth';
import { icuProcedureService } from '@/services/icuProcedureService';

// ICU Procedure Data Structure
interface ICUProcedure {
  id: number;
  name: string;
  coverImage: string;
  description: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

interface ICUModeProps {
  onBack?: () => void;
  onNavigate?: (target: string) => void;
  onOpenProcedure?: (procedureId: number) => void;
}

// Enhanced procedure descriptions with aspirational copy
const ENHANCED_DESCRIPTIONS = {
  1: "Master life-saving vascular access",
  2: "Real-time hemodynamic monitoring mastery", 
  3: "Advanced airway mastery awaits",
  4: "Emergency chest procedures",
  5: "Neurologic assessment expertise",
  6: "Airway mastery completion",
  7: "Abdominal emergency skills",
  8: "Thoracic intervention mastery",
  9: "Cardiac emergency procedures",
  10: "Vascular access expertise",
  11: "Emergency cardiac skills",
  12: "Essential GI procedures", 
  13: "Critical cardiac recognition"
};
const ICU_PROCEDURES: ICUProcedure[] = [
  { id: 1, name: "Central Line Insertion", coverImage: "/images/icu-procedure-cover/right-ijv-central-line.jpg", description: "Master central venous access", category: "Vascular Access", difficulty: "Intermediate" },
  { id: 2, name: "Arterial Line Placement", coverImage: "/images/icu-procedure-cover/arterial-line.jpg", description: "Continuous BP monitoring", category: "Vascular Access", difficulty: "Intermediate" },
  { id: 3, name: "Intubation Procedure", coverImage: "/images/icu-procedure-cover/rapid-sequence-intubation.jpg", description: "Secure airway management", category: "Airway", difficulty: "Advanced" },
  { id: 4, name: "Chest Tube Insertion", coverImage: "/images/icu-procedure-cover/needle-decompression.jpg", description: "Drain pleural space", category: "Thoracic", difficulty: "Advanced" },
  { id: 5, name: "Lumbar Puncture", coverImage: "/images/icu-procedure-cover/lumbar-puncture.jpg", description: "CSF analysis procedure", category: "Neurologic", difficulty: "Intermediate" },
  { id: 6, name: "Advanced Intubation", coverImage: "/images/icu-procedure-cover/5-types-of-intubation.jpg", description: "Advanced airway techniques", category: "Airway", difficulty: "Advanced" },
  { id: 7, name: "Paracentesis", coverImage: "/images/icu-procedure-cover/abdomninocentesis.jpg", description: "Abdominal fluid drainage", category: "Abdominal", difficulty: "Intermediate" },
  { id: 8, name: "Thoracentesis", coverImage: "/images/icu-procedure-cover/plural-tapping.jpg", description: "Pleural fluid removal", category: "Thoracic", difficulty: "Intermediate" },
  { id: 9, name: "Pericardiocentesis", coverImage: "/images/icu-procedure-cover/pericardiocentesis.jpg", description: "Emergency cardiac procedure", category: "Cardiac", difficulty: "Advanced" },
  { id: 10, name: "Central Line Mastery", coverImage: "/images/icu-procedure-cover/3-methods-central-lines.jpg", description: "Multiple approach techniques", category: "Vascular Access", difficulty: "Advanced" },
  { id: 11, name: "Defibrillation & Cardioversion", coverImage: "/images/icu-procedure-cover/defibrillation-cardioversion.jpg", description: "Emergency rhythm management", category: "Cardiac", difficulty: "Advanced" },
  { id: 12, name: "Ryles Tube Insertion", coverImage: "/images/icu-procedure-cover/ryles-tube-insertion.jpg", description: "Nasogastric tube placement", category: "GI Access", difficulty: "Beginner" },
  { id: 13, name: "STEMI Recognition", coverImage: "/images/icu-procedure-cover/st-elevation-in-mi.jpg", description: "Critical ECG interpretation", category: "Cardiac", difficulty: "Intermediate" }
];

// ICU Mode State Management
const getICUModeState = () => {
  const stored = localStorage.getItem('icu-mode-progress');
  if (stored) {
    return JSON.parse(stored);
  }
  return {
    currentProcedureIndex: 0,
    completedProcedures: [],
    lastCompletedDate: null,
    startDate: new Date().toISOString().split('T')[0] // Today
  };
};

const saveICUModeState = (state: any) => {
  localStorage.setItem('icu-mode-progress', JSON.stringify(state));
};

// Calculate days since start
const getDaysSinceStart = (startDate: string) => {
  const start = new Date(startDate);
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - start.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

export const ICUModeScreen: React.FC<ICUModeProps> = ({
  onBack,
  onNavigate,
  onOpenProcedure
}) => {
  const [icuState, setIcuState] = useState(getICUModeState);
  const [todaysProcedure, setTodaysProcedure] = useState<ICUProcedure | null>(null);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [selectedProcedureToUnlock, setSelectedProcedureToUnlock] = useState<{ id: number; name: string } | null>(null);
  const { user } = useAuth();
  const [userProgress, setUserProgress] = useState<any>(null);
  
  // Track unlock states for all procedures
  const [procedureUnlockStates, setProcedureUnlockStates] = useState<{ [key: number]: boolean }>({});

  // Load user's purchase status from Firebase
  // Re-loads when user changes (including after successful purchase)
  useEffect(() => {
    const loadUserProgress = async () => {
      if (!user) return;
      try {
        console.log('📊 Loading ICU progress for user:', user.uid);
        const progress = await icuProcedureService.getUserProgress(user.uid);
        setUserProgress(progress);
        
        console.log('🔓 Checking unlock states for all procedures');
        // Load unlock states for all procedures
        const states: { [key: number]: boolean } = {};
        for (let i = 0; i < ICU_PROCEDURES.length; i++) {
          const isUnlocked = await icuProcedureService.isProcedureUnlocked(user.uid, i + 1);
          states[i] = isUnlocked;
          if (isUnlocked) {
            console.log(`✅ Procedure ${i + 1} is unlocked`);
          }
        }
        setProcedureUnlockStates(states);
        console.log('✅ All unlock states loaded');
      } catch (error) {
        console.error('❌ Error loading user progress:', error);
      }
    };
    loadUserProgress();
  }, [user]);
  
  // Helper to check unlock status from state
  const isProcedureUnlocked = (procedureIndex: number) => {
    return procedureUnlockStates[procedureIndex] ?? false;
  };

  useEffect(() => {
    const daysSinceStart = getDaysSinceStart(icuState.startDate);
    const currentProcedureIndex = Math.min(daysSinceStart, ICU_PROCEDURES.length - 1);
    
    // Update current procedure based on days elapsed
    const updatedState = {
      ...icuState,
      currentProcedureIndex
    };
    
    setIcuState(updatedState);
    saveICUModeState(updatedState);
    
    // Set today's unlocked procedure
    setTodaysProcedure(ICU_PROCEDURES[currentProcedureIndex]);
  }, []);

  const isCompleted = (procedureIndex: number) => {
    return icuState.completedProcedures.includes(procedureIndex);
  };

  // Get appropriate mascot based on progress
  const getMascotForProgress = () => {
    const progress = icuState.completedProcedures.length;
    if (progress >= 10) return "/images/mascots/Dr. pulse_won.png";
    if (progress >= 7) return "/images/mascots/Dr. Pulse_teaching.png";
    if (progress >= 3) return "/images/mascots/heart-mascot-celebrating.png";
    return "/images/mascots/Dr. Pulse_teaching.png";
  };

  const getMotivationalMessage = () => {
    const progress = icuState.completedProcedures.length;
    if (progress >= 10) return "You're becoming an ICU expert!";
    if (progress >= 7) return "Excellent progress, future resident!";
    if (progress >= 3) return "Building real ICU skills!";
    return "One procedure a day builds ICU mastery.";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-md mx-auto">
        
        {/* COMPACT HEADER - Minimal vertical space */}
        <div className="bg-white/80 backdrop-blur sticky top-0 z-10 px-4 py-3 border-b border-gray-100">
          <div className="flex items-center justify-between">
            {onBack && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onBack}
                className="p-1.5 hover:bg-gray-100"
              >
                <ArrowLeft className="w-4 h-4 text-gray-600" />
              </Button>
            )}
            
            <div className="flex-1 text-center">
              <h1 className="text-lg font-bold text-gray-900">ICU Mode</h1>
              <div className="flex items-center justify-center gap-2 text-xs text-gray-600">
                <span>One procedure a day</span>
                <span>•</span>
                <span className="font-medium">Day {icuState.currentProcedureIndex + 1} / 13</span>
              </div>
            </div>
            
            <div className="w-8"></div> {/* Spacer for balance */}
          </div>
        </div>

        {/* CONTENT AREA */}
        <div className="p-4 space-y-6">

          {/* TODAY'S FOCUS - Primary hero, most important section */}
          {todaysProcedure && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <h2 className="text-lg font-bold text-gray-900">Today's Focus</h2>
                <Badge className="bg-red-500 text-white text-xs px-2 py-0.5">
                  DAY {icuState.currentProcedureIndex + 1}
                </Badge>
              </div>

              <Card className="overflow-hidden shadow-lg border-0 bg-white">
                <CardContent className="p-0">
                  {/* Procedure Cover Image */}
                  <div className="relative">
                    <img
                      src={todaysProcedure.coverImage}
                      alt={todaysProcedure.name}
                      className="w-full h-48 object-cover"
                      onError={(e) => {
                        e.currentTarget.src = '/images/placeholder-procedure.png';
                      }}
                    />
                    
                    {/* Completion Badge */}
                    {isCompleted(icuState.currentProcedureIndex) && (
                      <div className="absolute top-3 right-3">
                        <div className="bg-green-500 text-white rounded-full p-1.5">
                          <Award className="w-4 h-4" />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Procedure Info */}
                  <div className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-xs">
                        {todaysProcedure.category}
                      </Badge>
                      <Badge 
                        variant={todaysProcedure.difficulty === 'Advanced' ? 'destructive' : 'secondary'}
                        className="text-xs"
                      >
                        {todaysProcedure.difficulty}
                      </Badge>
                    </div>
                    
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {todaysProcedure.name}
                    </h3>
                    
                    <p className="text-sm text-gray-600 mb-4">
                      {todaysProcedure.description}
                    </p>

                    {/* Action Button */}
                    {isCompleted(icuState.currentProcedureIndex) ? (
                      <Button 
                        variant="outline" 
                        className="w-full py-2.5 font-medium"
                        onClick={() => onOpenProcedure?.(todaysProcedure.id)}
                      >
                        ✅ Review Completed Procedure
                      </Button>
                    ) : (
                      <Button 
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 font-medium"
                        onClick={() => onOpenProcedure?.(todaysProcedure.id)}
                      >
                        Start Today's Procedure
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Context - Compact info row */}
              <div className="flex items-center gap-4 mt-3 text-sm text-gray-600 bg-blue-50 rounded-lg px-3 py-2">
                <div className="flex items-center gap-1">
                  <Target className="w-4 h-4 text-blue-600" />
                  <span>🎯 Goal: Master this ICU procedure</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span>⏱️ 15–20 min</span>
                </div>
              </div>
            </div>
          )}

          {/* UPCOMING PROCEDURES - Good structure, enhanced with action buttons */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Upcoming Procedures</h3>
              <span className="text-sm text-gray-500">
                {ICU_PROCEDURES.length - icuState.currentProcedureIndex - 1} remaining
              </span>
            </div>

            {/* All-Access Bundle Promo */}
            {!userProgress?.hasAllUnlocked && (
              <Card className="mb-4 bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0">
                      <Crown className="w-6 h-6 text-purple-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-purple-900 mb-1">
                        Unlock All Procedures
                      </h4>
                      <p className="text-sm text-purple-700 mb-2">
                        Get instant access to all 13 ICU procedures for just ₹199
                      </p>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xs line-through text-purple-400">₹377</span>
                        <span className="text-lg font-bold text-purple-900">₹199</span>
                        <span className="px-2 py-0.5 bg-purple-600 text-white text-xs rounded-full">
                          Save 47%
                        </span>
                      </div>
                      <Button 
                        size="sm"
                        className="bg-purple-600 hover:bg-purple-700 text-white"
                        onClick={() => {
                          setSelectedProcedureToUnlock({ id: 1, name: 'All Procedures' });
                          setShowUnlockModal(true);
                        }}
                      >
                        <Unlock className="w-3 h-3 mr-1" />
                        Unlock All Now
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
            
            <div className="space-y-3">
              {ICU_PROCEDURES.map((procedure, index) => {
                // Skip today's procedure (already shown above)
                if (index === icuState.currentProcedureIndex) return null;
                
                const unlocked = isProcedureUnlocked(index);
                const completed = isCompleted(index);
                const enhancedDesc = ENHANCED_DESCRIPTIONS[procedure.id as keyof typeof ENHANCED_DESCRIPTIONS];
                
                // Determine if this is the next procedure that unlocks tomorrow
                const isNextProcedure = userProgress && 
                  userProgress.completedProcedures.length > 0 && 
                  procedure.id === Math.max(...userProgress.completedProcedures) + 1;
                
                // Check if completed today (same day as last completion)
                const completedToday = userProgress && 
                  userProgress.lastCompletionDate === new Date().toISOString().split('T')[0];
                
                return (
                  <Card 
                    key={procedure.id}
                    className={cn(
                      "overflow-hidden transition-all border",
                      unlocked ? "border-green-200 bg-white shadow-sm" : "border-gray-200 bg-gray-50"
                    )}
                  >
                    <CardContent className="p-0">
                      <div className="flex">
                        {/* Small Procedure Thumbnail */}
                        <div className="relative w-20 h-20 flex-shrink-0">
                          <img
                            src={procedure.coverImage}
                            alt={procedure.name}
                            className={cn(
                              "w-full h-full object-cover",
                              !unlocked && "filter blur-sm opacity-50"
                            )}
                            onError={(e) => {
                              e.currentTarget.src = '/images/placeholder-procedure.png';
                            }}
                          />
                          
                          {/* Lock Overlay */}
                          {!unlocked && (
                            <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center">
                              <Lock className="w-4 h-4 text-white mb-1" />
                              {isNextProcedure && completedToday && (
                                <span className="text-[8px] text-white font-semibold">Tomorrow</span>
                              )}
                            </div>
                          )}

                          {/* Completion Badge */}
                          {completed && (
                            <div className="absolute -top-1 -right-1">
                              <div className="bg-green-500 text-white rounded-full p-1">
                                <Award className="w-3 h-3" />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Procedure Details */}
                        <div className="flex-1 p-3 flex flex-col">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="outline" className="text-xs">
                              Day {index + 1}
                            </Badge>
                            <Badge 
                              variant="outline"
                              className={cn(
                                "text-xs",
                                procedure.difficulty === 'Advanced' && "border-red-300 text-red-600",
                                procedure.difficulty === 'Intermediate' && "border-yellow-300 text-yellow-600",
                                procedure.difficulty === 'Beginner' && "border-green-300 text-green-600"
                              )}
                            >
                              {procedure.difficulty}
                            </Badge>
                          </div>
                          
                          <h4 className={cn(
                            "font-medium text-sm mb-1",
                            unlocked ? "text-gray-900" : "text-gray-500"
                          )}>
                            {procedure.name}
                          </h4>
                          
                          <p className={cn(
                            "text-xs mb-2 flex-1",
                            unlocked ? "text-gray-600" : "text-gray-400"
                          )}>
                            {enhancedDesc}
                          </p>

                          {/* Unlock Status Info */}
                          {!unlocked && isNextProcedure && completedToday && (
                            <div className="flex items-center gap-1 text-xs text-orange-600 mb-1.5 font-medium">
                              <Calendar className="w-3 h-3" />
                              <span>Unlocks Tomorrow</span>
                            </div>
                          )}
                          
                          {!unlocked && !isNextProcedure && (
                            <div className="flex items-center gap-1 text-xs text-gray-500 mb-1.5">
                              <Lock className="w-3 h-3" />
                              <span>Locked</span>
                            </div>
                          )}

                          {/* Action Button */}
                          <div className="mt-auto">
                            {completed ? (
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="w-full text-xs py-1.5"
                                onClick={() => onOpenProcedure?.(procedure.id)}
                              >
                                ✅ Review
                              </Button>
                            ) : unlocked ? (
                              <Button 
                                size="sm" 
                                className="w-full bg-green-600 hover:bg-green-700 text-white text-xs py-1.5"
                                onClick={() => onOpenProcedure?.(procedure.id)}
                              >
                                Start Procedure →
                              </Button>
                            ) : isNextProcedure && completedToday ? (
                              // Next procedure - unlocks tomorrow (no action possible)
                              <Button 
                                variant="outline" 
                                size="sm" 
                                disabled
                                className="w-full text-xs py-1.5 border-orange-200 text-orange-700 bg-orange-50 cursor-not-allowed opacity-60"
                              >
                                <Calendar className="w-3 h-3 mr-1" />
                                Unlocks Tomorrow
                              </Button>
                            ) : (
                              // Other locked procedures - show unlock button
                              <div className="space-y-1.5">
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="w-full text-xs py-1.5 border-purple-300 text-purple-700 hover:bg-purple-50"
                                  onClick={() => {
                                    setSelectedProcedureToUnlock({ id: procedure.id, name: procedure.name });
                                    setShowUnlockModal(true);
                                  }}
                                >
                                  <Crown className="w-3 h-3 mr-1" />
                                  Unlock for ₹29
                                </Button>
                                <div className="flex items-center justify-center gap-1 text-xs text-gray-400">
                                  <Lock className="w-3 h-3" />
                                  <span>Or unlock sequentially each day</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* AFTER ICU MODE - Compact teaser section */}
          <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <img 
                  src="/images/mascots/Dr. pulse_won.png"
                  alt="Future Success" 
                  className="w-8 h-8 object-contain"
                />
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-purple-900 mb-1">
                    🚀 After ICU Mode
                  </h3>
                  <p className="text-xs text-purple-700 mb-2">
                    Advanced challenges, emergency simulations, combined scenarios
                  </p>
                  <p className="text-xs text-purple-600 italic">
                    "ICU Mode is just the beginning."
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* PROGRESS FOOTER - Compact */}
          <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <img 
                    src={getMascotForProgress()}
                    alt="Progress" 
                    className="w-6 h-6 object-contain"
                  />
                  <span className="text-sm font-medium text-blue-900">
                    {icuState.completedProcedures.length} / {ICU_PROCEDURES.length} procedures
                  </span>
                </div>
                
                <div className="text-right">
                  <div className="text-lg font-bold text-blue-600">
                    {Math.round((icuState.completedProcedures.length / ICU_PROCEDURES.length) * 100)}%
                  </div>
                </div>
              </div>
              
              <div className="w-full bg-blue-200 rounded-full h-2 mb-2">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full transition-all duration-500"
                  style={{ 
                    width: `${(icuState.completedProcedures.length / ICU_PROCEDURES.length) * 100}%` 
                  }}
                />
              </div>
              
              <p className="text-xs text-center text-blue-600">
                "Consistency beats cramming" 💙
              </p>
            </CardContent>
          </Card>
          
        </div>
      </div>

      {/* Unlock Modal */}
      {showUnlockModal && selectedProcedureToUnlock && (
        <ICUProcedureUnlockModal
          isOpen={showUnlockModal}
          onClose={() => {
            setShowUnlockModal(false);
            setSelectedProcedureToUnlock(null);
          }}
          procedureId={selectedProcedureToUnlock.id}
          procedureName={selectedProcedureToUnlock.name}
          onPurchaseSuccess={async (type) => {
            console.log('🎉 Purchase successful! Type:', type);
            console.log('🔄 Refreshing unlock states to reflect purchase...');
            
            // 🔄 CRITICAL: Refresh user progress AND unlock states after purchase
            // This ensures purchased procedures bypass day-based restrictions immediately
            if (user?.uid) {
              try {
                const progress = await icuProcedureService.getUserProgress(user.uid);
                setUserProgress(progress);
                console.log('✅ User progress refreshed:', progress);
                
                // Reload unlock states for all procedures
                const states: { [key: number]: boolean } = {};
                for (let i = 0; i < ICU_PROCEDURES.length; i++) {
                  const isUnlocked = await icuProcedureService.isProcedureUnlocked(user.uid, i + 1);
                  states[i] = isUnlocked;
                  if (isUnlocked) {
                    console.log(`✅ Procedure ${i + 1} is now unlocked`);
                  }
                }
                setProcedureUnlockStates(states);
                console.log('✅ All unlock states refreshed - purchases bypass day restrictions');
              } catch (error) {
                console.error('❌ Error refreshing after purchase:', error);
              }
            }
            
            setShowUnlockModal(false);
            setSelectedProcedureToUnlock(null);
          }}
        />
      )}
    </div>
  );
};

export default ICUModeScreen;