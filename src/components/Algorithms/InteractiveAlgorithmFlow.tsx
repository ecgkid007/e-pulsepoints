import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Clock, CheckCircle, Circle, X, Play, 
  Heart, Activity, Zap, Shield, Target, 
  Brain, Eye, Stethoscope, AlertTriangle, 
  Waves, LifeBuoy, Timer, Siren,
  Thermometer, Droplets, Wind, 
  Pill, Syringe, UserMinus, Monitor,
  Download, Loader2
} from 'lucide-react';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '@/firebase';
import { useAuth } from '../../hooks/useAuth';
import { ScenarioStep, ScenarioOption } from '../../types/algorithmTypes';
import { useEnhancedSounds } from '../../hooks/useEnhancedSounds';
import { exportAlgorithmToPDF } from '@/utils/AlgorithmPDFExporter';
import { toast } from '@/components/ui/use-toast';

interface ZigZagScenarioStep {
  id: string | number;
  title: string;
  description: string;
  scenario?: string;
  options: string[];
  correctAnswer?: number;
  feedback?: string;
  timeLimit?: number;
}

interface InteractiveAlgorithmFlowProps {
  steps: ScenarioStep[];
  algorithmId: string | number;
  onComplete: () => void;
  onNavigateToQuiz: () => void;
}

const InteractiveAlgorithmFlow: React.FC<InteractiveAlgorithmFlowProps> = ({
  steps,
  algorithmId,
  onComplete,
  onNavigateToQuiz
}) => {
  const { user } = useAuth();
  const userId = user?.uid || 'guest';
  const { 
    playClickSound, 
    playSuccessChime, 
    playErrorBuzz, 
    playPulseSound,
    playHeartMonitorBeep,
    playAlertSound,
    playSwooshSound,
    playConfetti
  } = useEnhancedSounds();
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());
  const [selectedStep, setSelectedStep] = useState<ZigZagScenarioStep | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const timerRef = useRef<number>();

  // Load saved progress
  useEffect(() => {
    const loadProgress = async () => {
      if (userId !== 'guest') {
        try {
          const progressDoc = await getDoc(doc(db, `users/${userId}/algorithmProgress/${algorithmId}`));
          if (progressDoc.exists()) {
            const data = progressDoc.data();
            setCompletedSteps(new Set(data.completedSteps || []));
          }
        } catch (error) {
          console.log('Progress loading skipped for guest user or no data available');
          // Don't show error for guest users or missing data
        }
      }
    };
    loadProgress();
  }, [userId, algorithmId]);

  // Timer effect - SILENT by default (ACLS-serious mode)
  useEffect(() => {
    if (isTimerActive && timeLeft > 0) {
      // No ticking sound - calm, clinical thinking mode
      timerRef.current = window.setTimeout(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleTimeExpired();
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isTimerActive, timeLeft]);

  const handleTimeExpired = () => {
    // Subtle pulse/heartbeat on timeout only
    playPulseSound();
    setIsTimerActive(false);
    setShowFeedback(true);
    setTimeout(() => {
      closeScenario();
    }, 3000);
  };

  const openScenario = (step: ScenarioStep) => {
    playSwooshSound(); // Swoosh sound for opening
    setTimeout(() => playAlertSound(), 200); // Alert sound after opening
    
    // Convert ScenarioStep to ZigZagScenarioStep format
    const zigZagStep: ZigZagScenarioStep = {
      ...step,
      scenario: step.scenarioText || step.description,
      options: step.options?.map((opt: ScenarioOption) => opt.label) || [],
      correctAnswer: step.options?.findIndex((opt: ScenarioOption) => opt.isCorrect) || 0,
      feedback: step.options?.find((opt: ScenarioOption) => opt.isCorrect)?.feedback || 'Great job! You selected the correct option.',
      timeLimit: 30
    };
    
    setSelectedStep(zigZagStep);
    setSelectedAnswer(null);
    setShowFeedback(false);
    setTimeLeft(zigZagStep.timeLimit || 30);
    setIsTimerActive(true);
  };

  const closeScenario = () => {
    playClickSound(); // Click sound when closing
    setSelectedStep(null);
    setSelectedAnswer(null);
    setShowFeedback(false);
    setIsTimerActive(false);
    setTimeLeft(30);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
  };

  const handleAnswerSelect = (answerIndex: number) => {
    playClickSound();
    setSelectedAnswer(answerIndex);
  };

  const handleSubmitAnswer = async () => {
    if (selectedStep && selectedAnswer !== null) {
      setIsTimerActive(false);
      setShowFeedback(true);

      const isCorrect = selectedAnswer === (selectedStep.correctAnswer || 0);
      
      // Play sound based on answer correctness
      if (isCorrect) {
        playSuccessChime();
      } else {
        playErrorBuzz();
      }
      
      if (isCorrect) {
        const newCompletedSteps = new Set(completedSteps);
        newCompletedSteps.add(selectedStep.id.toString());
        setCompletedSteps(newCompletedSteps);

        // Save progress to Firebase
        if (userId !== 'guest') {
          try {
            await setDoc(doc(db, `users/${userId}/algorithmProgress/${algorithmId}`), {
              completedSteps: Array.from(newCompletedSteps),
              lastUpdated: new Date().toISOString()
            }, { merge: true });
            console.log('✅ Progress saved successfully');
          } catch (error) {
            console.log('Progress saving skipped - continuing without cloud sync');
            // Continue functionality even if saving fails
          }
        }

        // Check if all steps completed
        if (newCompletedSteps.size === steps.length) {
          playConfetti();
          setTimeout(() => {
            onComplete();
          }, 2000);
        }
      }

      // Auto-close after 3 seconds
      setTimeout(() => {
        closeScenario();
      }, 3000);
    }
  };

  const getStepPosition = (index: number) => {
    const isEven = index % 2 === 0;
    return {
      alignSelf: isEven ? 'flex-start' : 'flex-end',
      marginLeft: isEven ? '0' : 'auto',
      marginRight: isEven ? 'auto' : '0'
    };
  };

  const getScenarioIcon = (title: string, scenario: string = '') => {
    const content = (title + ' ' + scenario).toLowerCase();
    
    // CPR related scenarios
    if (content.includes('cpr') || content.includes('chest compression') || content.includes('cardiac arrest')) {
      return <Heart className="w-6 h-6 text-red-500" />;
    }
    
    // Defibrillation scenarios  
    if (content.includes('defib') || content.includes('shock') || content.includes('vfib') || content.includes('vtach')) {
      return <Zap className="w-6 h-6 text-yellow-500" />;
    }
    
    // ECG/Rhythm scenarios
    if (content.includes('ecg') || content.includes('rhythm') || content.includes('monitor') || content.includes('lead')) {
      return <Activity className="w-6 h-6 text-blue-500" />;
    }
    
    // Airway scenarios
    if (content.includes('airway') || content.includes('intubat') || content.includes('breathing') || content.includes('ventilat')) {
      return <Wind className="w-6 h-6 text-cyan-500" />;
    }
    
    // IV/Medication scenarios
    if (content.includes('medication') || content.includes('drug') || content.includes('inject') || content.includes('epinephrine') || content.includes('amiodarone')) {
      return <Syringe className="w-6 h-6 text-purple-500" />;
    }
    
    // Emergency/Alert scenarios
    if (content.includes('emergency') || content.includes('urgent') || content.includes('stat') || content.includes('code')) {
      return <Siren className="w-6 h-6 text-red-600" />;
    }
    
    // Assessment scenarios
    if (content.includes('assess') || content.includes('check') || content.includes('evaluate') || content.includes('examine')) {
      return <Stethoscope className="w-6 h-6 text-green-500" />;
    }
    
    // Temperature/Fever scenarios
    if (content.includes('temperature') || content.includes('fever') || content.includes('hypotherm')) {
      return <Thermometer className="w-6 h-6 text-orange-500" />;
    }
    
    // Fluid/IV scenarios
    if (content.includes('fluid') || content.includes('saline') || content.includes('bolus') || content.includes('iv')) {
      return <Droplets className="w-6 h-6 text-blue-400" />;
    }
    
    // Monitoring scenarios
    if (content.includes('monitor') || content.includes('observe') || content.includes('vitals')) {
      return <Monitor className="w-6 h-6 text-indigo-500" />;
    }
    
    // Default medical icon
    return <Heart className="w-6 h-6 text-red-500" />;
  };

  const getStepIcon = (index: number) => {
    const icons = [
      Heart, Activity, Stethoscope, Brain, 
      Eye, Shield, Target, AlertTriangle,
      Waves, LifeBuoy, Zap, Timer,
      Syringe, Wind, Thermometer, Monitor
    ];
    const IconComponent = icons[index % icons.length];
    return <IconComponent className="w-4 h-4" />;
  };

  const isStepCompleted = (stepId: string | number) => completedSteps.has(stepId.toString());
  const isStepAccessible = (index: number) => {
    if (index === 0) return true;
    return isStepCompleted(steps[index - 1].id);
  };

  // Handle PDF export
  const handleExportPDF = async () => {
    setIsExportingPDF(true);
    try {
      // Check if user has enough gems (50 gems required)
      // TODO: Implement gem deduction via gameState hook
      // For now, just export

      // Transform steps to PDF format with full quiz details
      const pdfData = {
        name: `Algorithm ${algorithmId}`,
        description: `Interactive algorithm with ${steps.length} clinical decision steps`,
        difficulty: 'Clinical',
        category: 'Emergency Medicine',
        steps: steps.map((step, index) => {
          // Find correct option
          const correctOption = step.options?.find(opt => opt.isCorrect);
          
          return {
            question: `${step.title}\n\nScenario: ${step.scenarioText || step.description}`,
            correctAnswer: correctOption?.label || 'See feedback below',
            options: step.options?.map(opt => opt.label) || [],
            feedback: correctOption?.feedback || step.description
          };
        })
      };

      await exportAlgorithmToPDF(pdfData);
      
      // Track download
      if (userId && userId !== 'guest') {
        try {
          const { downloadTrackingService } = await import('@/services/downloadTrackingService');
          await downloadTrackingService.trackAlgorithmPDF(
            userId,
            algorithmId,
            pdfData.name
          );
        } catch (error) {
          console.error('Failed to track download:', error);
        }
      }
      
      toast({
        title: '✅ PDF Downloaded',
        description: 'Algorithm exported successfully! Check Downloads. Cost: 50 gems',
        duration: 3000
      });
      
      playSuccessChime();
    } catch (error) {
      console.error('PDF export failed:', error);
      toast({
        title: '❌ Export Failed',
        description: 'Could not generate PDF. Please try again.',
        variant: 'destructive',
        duration: 3000
      });
      playErrorBuzz();
    } finally {
      setIsExportingPDF(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 relative overflow-hidden">
      {/* Enhanced ECG Wave Background Pattern */}
      <div className="absolute inset-0 opacity-[0.03]">
        <svg className="w-full h-full" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id="ecg-pattern" x="0" y="0" width="200" height="100" patternUnits="userSpaceOnUse">
              <path d="M0,50 L40,50 L50,20 L60,80 L70,10 L80,90 L90,50 L200,50" stroke="currentColor" strokeWidth="1" fill="none" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#ecg-pattern)" />
        </svg>
      </div>

      {/* Mobile Header with Back Button - Ultra Compact */}
      <div className="relative bg-gradient-to-br from-[#5FC8FF] via-[#4578FF] to-[#3A54FF] text-white px-2 pt-1.5 pb-2 shadow-lg">
        {/* Subtle White Overlay */}
        <div className="absolute inset-0 bg-white opacity-[0.1]"></div>
        
        {/* Enhanced ECG Wave Background */}
        <div className="absolute inset-0 opacity-[0.08] overflow-hidden">
          <svg className="w-full h-full" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice">
            <defs>
              <pattern id="ecg-header-pattern" x="0" y="0" width="180" height="80" patternUnits="userSpaceOnUse">
                <path d="M0,40 L30,40 L35,15 L42,65 L48,10 L55,70 L62,40 L180,40" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.6" />
                <path d="M0,50 L25,50 L32,25 L38,75 L45,20 L52,80 L58,50 L180,50" stroke="currentColor" strokeWidth="1" fill="none" opacity="0.4" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#ecg-header-pattern)" />
          </svg>
        </div>
        
        <div className="relative z-10">
          {/* Back Button - Ultra Compact */}
          <button 
            onClick={() => window.history.back()}
            className="flex items-center gap-1 text-white mb-1.5 hover:bg-white/10 px-1.5 py-1 rounded-md transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="font-medium text-[12px]">Back</span>
          </button>

          {/* Title - Ultra Compact */}
          <div className="text-center mb-1.5">
            <h2 className="text-[14px] sm:text-[16px] font-bold drop-shadow-sm mb-0.5">Interactive Algorithm</h2>
            <p className="text-white/70 text-[10px] font-medium">Master each step to save lives</p>
          </div>

          {/* Export PDF Button - Below title for mobile optimization */}
          <div className="flex justify-center mb-1.5">
            <button
              onClick={handleExportPDF}
              disabled={isExportingPDF}
              className="bg-white/20 hover:bg-white/30 backdrop-blur-sm px-2.5 sm:px-3 py-1.5 rounded-md text-white text-[11px] sm:text-xs font-medium flex items-center gap-1.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-white/30 shadow-lg"
              title="Export algorithm as PDF (50 gems)"
            >
              {isExportingPDF ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>Export PDF</span>
              <span className="bg-yellow-400 text-yellow-900 px-1.5 py-0.5 rounded text-[10px] font-bold">50💎</span>
            </button>
          </div>
          
          {/* Progress Bar */}
          <div className="relative">
            <div className="h-1 bg-white/25 rounded-full overflow-hidden">
              <div
                className="bg-white h-full rounded-full transition-all duration-700 ease-out"
                style={{ width: `${(completedSteps.size / steps.length) * 100}%` }}
              />
            </div>
            <div className="flex justify-between mt-1 text-[10px] text-white/70 font-medium">
              <span>Progress</span>
              <span>{completedSteps.size}/{steps.length}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full px-3 py-4 min-h-[calc(100vh-200px)]">
        {/* Mobile-Optimized Zig-Zag Steps */}
        <div className="relative max-w-[400px] mx-auto">
          {steps.map((step, index) => {
            const isEven = index % 2 === 0;
            const isCompleted = isStepCompleted(step.id);
            const isAccessible = isStepAccessible(index);
            const stepNumber = index + 1;
            
            return (
              <div key={step.id} className="mb-6 relative flex" style={{ justifyContent: isEven ? 'flex-start' : 'flex-end' }}>
                {/* Mobile Curved Connector Lines */}
                {index > 0 && (
                  <div className={`absolute -top-3 ${isEven ? 'left-1/2 -translate-x-1/2' : 'right-1/2 translate-x-1/2'} z-0`}>
                    <svg width="80" height="30" className="overflow-visible">
                      <path 
                        d={isEven ? "M 40 0 Q 20 15 0 30" : "M 40 0 Q 60 15 80 30"} 
                        stroke="#e5e7eb" 
                        strokeWidth="2" 
                        fill="none"
                        strokeDasharray={isCompleted ? "none" : "4,4"}
                        className={isCompleted ? "stroke-green-400" : "stroke-gray-300"}
                      />
                    </svg>
                  </div>
                )}

                {/* Compact Card with Visible Border & Gradient - Zig-Zag Layout */}
                <motion.div
                  className={`
                    relative w-[280px] rounded-[16px] cursor-pointer overflow-visible
                    transition-all duration-300 transform hover:scale-[1.02] hover:-translate-y-1
                    shadow-[0px_6px_18px_rgba(0,0,0,0.12)]
                    ${isCompleted
                      ? 'bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 border-[2.5px] border-emerald-400'
                      : isAccessible
                      ? isEven
                        ? 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 border-[2.5px] border-blue-400 hover:shadow-[0px_10px_25px_rgba(59,130,246,0.2)]'
                        : 'bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 border-[2.5px] border-green-400 hover:shadow-[0px_10px_25px_rgba(16,185,129,0.2)]'
                      : 'bg-gradient-to-br from-gray-100 via-gray-50 to-gray-100 border-[2.5px] border-gray-300 opacity-60 cursor-not-allowed'
                    }
                  `}
                  onClick={() => {
                    if (isAccessible) {
                      playSwooshSound();
                      openScenario(step);
                    }
                  }}
                  whileHover={isAccessible ? { scale: 1.02, y: -4 } : {}}
                  whileTap={isAccessible ? { scale: 0.98 } : {}}
                >
                  {/* Larger Step Number Bubble with Better Spacing */}
                  <div className={`
                    absolute -top-4 -left-4 w-[40px] h-[40px] rounded-full flex items-center justify-center
                    text-[16px] font-bold text-white z-20 shadow-[0_4px_12px_rgba(0,0,0,0.2)]
                    border-[3px] border-white
                    ${isCompleted 
                      ? 'bg-gradient-to-br from-emerald-400 via-green-500 to-emerald-600' 
                      : isAccessible 
                      ? isEven
                        ? 'bg-gradient-to-br from-blue-500 via-indigo-500 to-blue-600'
                        : 'bg-gradient-to-br from-green-500 via-emerald-500 to-green-600'
                      : 'bg-gradient-to-br from-gray-400 via-gray-500 to-gray-600'
                    }
                  `}>
                    {isCompleted ? (
                      <CheckCircle className="w-6 h-6" />
                    ) : (
                      <span className="text-white font-bold text-[16px]">{stepNumber}</span>
                    )}
                  </div>
                  
                  {/* Compact Content Wrapper */}
                  <div className="p-3">
                    {/* Visible XP Badge */}
                    {isAccessible && !isCompleted && (
                      <div className="absolute -top-2 -right-2 bg-gradient-to-br from-yellow-400 to-orange-500 text-white px-2.5 py-1 rounded-[10px] text-[9px] font-bold shadow-[0_3px_10px_rgba(0,0,0,0.2)] border-[2px] border-white z-10">
                        +5 XP
                      </div>
                    )}

                    {/* Done Badge */}
                    {isCompleted && (
                      <div className="absolute -top-2 -right-2 bg-gradient-to-br from-emerald-500 to-green-600 text-white px-2.5 py-1 rounded-[10px] text-[9px] font-bold shadow-[0_3px_10px_rgba(0,0,0,0.2)] border-[2px] border-white flex items-center gap-1 z-10">
                        ✓ Done
                      </div>
                    )}

                    {/* Difficulty Chip with Border */}
                    <div className={`
                      absolute top-2 right-2 px-2.5 py-1 rounded-[8px] text-[8px] font-bold shadow-[0_2px_6px_rgba(0,0,0,0.15)] z-10
                      ${index < 3 ? 'bg-white text-emerald-600 border-[1.5px] border-emerald-400' : 
                        index < 6 ? 'bg-white text-blue-600 border-[1.5px] border-blue-400' : 
                        'bg-white text-orange-600 border-[1.5px] border-orange-400'}
                    `}>
                      {index < 3 ? 'Easy' : index < 6 ? 'Medium' : 'Hard'}
                    </div>

                    {/* Compact Card Content - Heading Only */}
                    <div className="pt-4 pr-12 pb-2">
                      <h3 className="text-[15px] font-bold text-gray-800 leading-tight mb-3">
                        {step.title}
                      </h3>
                      
                      {/* Visible Action Icons Row */}
                      {isAccessible && (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {/* Prominent Timer Icon */}
                            <div className={`flex items-center gap-1 px-2.5 py-1.5 rounded-[8px] border-[1.5px] shadow-sm
                              ${isEven 
                                ? 'bg-blue-50 border-blue-300' 
                                : 'bg-green-50 border-green-300'}
                            `}>
                              <Clock className={`w-3.5 h-3.5 ${isEven ? 'text-blue-600' : 'text-green-600'}`} />
                              <span className={`text-[10px] font-bold ${isEven ? 'text-blue-700' : 'text-green-700'}`}>30s</span>
                            </div>
                            {/* Prominent Heart Icon */}
                            <div className="flex items-center p-1.5 rounded-[8px] bg-red-50 border-[1.5px] border-red-300 shadow-sm">
                              <Heart className="w-3.5 h-3.5 text-red-600" />
                            </div>
                          </div>
                          {/* Large Play Button */}
                          <div className={`p-2.5 rounded-[10px] shadow-md
                            ${isEven
                              ? 'bg-gradient-to-br from-blue-500 to-indigo-600'
                              : 'bg-gradient-to-br from-green-500 to-emerald-600'
                            }
                          `}>
                            <Play className="w-4 h-4 text-white fill-current" />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Mascot Sitting on Card - Larger and Positioned at Top-Right */}
                    <div className="absolute -top-8 -right-2 z-20">
                      <div className={`w-16 h-16 rounded-[12px] flex items-center justify-center shadow-lg border-[2px] border-white
                        ${isEven
                          ? 'bg-gradient-to-br from-blue-100 to-indigo-100'
                          : 'bg-gradient-to-br from-green-100 to-emerald-100'
                        }
                      `}>
                        <img 
                          src={
                            isCompleted 
                              ? "/images/mascots/heart-mascot-celebrating.png"  // Celebration
                              : isAccessible 
                                ? "/images/mascots/heart-mascot-thinking.png"  // Learning
                                : "/images/mascots/heart_mascot.png"  // Locked
                          }
                          alt={isCompleted ? "Level Up!" : isAccessible ? "Thinking" : "Locked"} 
                          className="w-12 h-12 object-contain"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            );
          })}
        </div>

        {/* Mobile-Optimized Progress Summary */}
        {completedSteps.size === steps.length && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 mx-4 p-5 bg-gradient-to-r from-green-400 to-emerald-500 rounded-[20px] shadow-[0_6px_20px_rgba(0,0,0,0.15)] text-white text-center"
          >
            <div className="text-2xl mb-2">🎉</div>
            <h3 className="text-lg font-bold mb-2">Algorithm Mastered!</h3>
            <p className="text-green-100 text-xs mb-4">You've completed all steps. Ready for the quiz?</p>
            <button
              onClick={onNavigateToQuiz}
              className="px-6 py-2 bg-white text-green-600 rounded-[14px] text-sm font-semibold hover:bg-green-50 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              Continue to Quiz →
            </button>
          </motion.div>
        )}
      </div>

      {/* Scenario Popup Modal */}
      <AnimatePresence>
        {selectedStep && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[28px] max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-gray-100"
            >
              {/* Enhanced Header */}
              <div className="p-6 bg-gradient-to-r from-[#5bbcf6] to-[#4f64ff] rounded-t-[28px] relative overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-10">
                  <svg className="w-full h-full" viewBox="0 0 100 100">
                    <pattern id="modal-pattern" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                      <circle cx="10" cy="10" r="2" fill="currentColor" />
                    </pattern>
                    <rect width="100%" height="100%" fill="url(#modal-pattern)" />
                  </svg>
                </div>
                
                <div className="flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-4">
                    <div className="bg-white/20 backdrop-blur-sm p-3 rounded-2xl shadow-lg">
                      {getScenarioIcon(selectedStep.title, selectedStep.scenario)}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white drop-shadow-sm">
                        {selectedStep.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="bg-white/20 text-white px-3 py-1 rounded-full text-xs font-semibold">
                          Medical Emergency
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    {/* Enhanced Timer */}
                    <div className={`
                      flex items-center px-4 py-2 rounded-full text-sm font-bold shadow-lg backdrop-blur-sm border border-white/20
                      ${timeLeft <= 10 ? 'bg-red-500 text-white animate-pulse' : 'bg-white/20 text-white'}
                    `}>
                      <Clock className="w-4 h-4 mr-2" />
                      {timeLeft}s
                    </div>
                    <button
                      onClick={closeScenario}
                      className="p-2 hover:bg-white/20 rounded-full transition-all bg-white/10 backdrop-blur-sm"
                    >
                      <X className="w-5 h-5 text-white" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Enhanced Content */}
              <div className="p-6">
                <div className="mb-6">
                  <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-3 text-lg">
                    <div className="bg-blue-100 p-2 rounded-xl">
                      <Activity className="w-5 h-5 text-blue-600" />
                    </div>
                    Scenario
                  </h4>
                  <div className="bg-gray-50 p-4 rounded-2xl mb-6 border border-gray-200">
                    <p className="text-gray-700 leading-relaxed text-base">{selectedStep.scenario}</p>
                  </div>
                </div>

                {!showFeedback ? (
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-4 text-lg">Choose the best action:</h4>
                    <div className="space-y-3 mb-6">
                      {selectedStep.options.map((option, index) => (
                        <motion.button
                          key={index}
                          onClick={() => handleAnswerSelect(index)}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className={`
                            w-full p-4 text-left rounded-2xl border-2 transition-all duration-200
                            hover:shadow-lg
                            ${selectedAnswer === index
                              ? 'border-blue-400 bg-blue-50 shadow-md'
                              : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                            }
                          `}
                        >
                          <div className="flex items-center gap-4">
                            <div className={`
                              w-8 h-8 rounded-full border-2 flex items-center justify-center font-semibold text-sm
                              ${selectedAnswer === index
                                ? 'border-blue-400 bg-blue-400 text-white'
                                : 'border-gray-300 bg-gray-50 text-gray-600'
                              }
                            `}>
                              {String.fromCharCode(65 + index)}
                            </div>
                            <span className="text-gray-800 font-medium">{option}</span>
                          </div>
                        </motion.button>
                      ))}
                    </div>

                    <button
                      onClick={handleSubmitAnswer}
                      disabled={selectedAnswer === null || timeLeft === 0}
                      className="w-full py-4 px-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl font-bold
                                 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed
                                 hover:from-green-600 hover:to-emerald-700 hover:shadow-xl hover:scale-[1.02] 
                                 transition-all duration-200 shadow-lg"
                    >
                      Submit Answer
                    </button>
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="space-y-3 mb-6">
                      {selectedStep.options.map((option, index) => {
                        const isCorrect = index === selectedStep.correctAnswer;
                        const isSelected = index === selectedAnswer;
                        
                        return (
                          <div
                            key={index}
                            className={`
                              p-4 rounded-2xl border-2 transition-all
                              ${isCorrect 
                                ? 'border-green-400 bg-gradient-to-r from-green-50 to-emerald-50 shadow-md' 
                                : isSelected 
                                  ? 'border-red-400 bg-gradient-to-r from-red-50 to-orange-50 shadow-md' 
                                  : 'border-gray-200 bg-gray-50'
                              }
                            `}
                          >
                            <div className="flex items-center gap-4">
                              <div className={`
                                w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold
                                ${isCorrect 
                                  ? 'border-green-500 bg-green-100 text-green-700' 
                                  : isSelected 
                                    ? 'border-red-500 bg-red-100 text-red-700' 
                                    : 'border-gray-300 bg-gray-100 text-gray-600'
                                }
                              `}>
                                {isCorrect ? '✓' : isSelected ? '✗' : String.fromCharCode(65 + index)}
                              </div>
                              <span className={`
                                flex-1 font-medium
                                ${isCorrect ? 'text-green-800' : isSelected ? 'text-red-800' : 'text-gray-600'}
                              `}>
                                {option}
                              </span>
                              {isCorrect && (
                                <div className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                                  Correct!
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {selectedAnswer === selectedStep.correctAnswer && (
                      <div className="text-center py-6">
                        <div className="bg-gradient-to-r from-green-400 to-emerald-500 text-white p-6 rounded-2xl shadow-lg">
                          {/* Success Mascot - Heart Celebrating */}
                          <img 
                            src="/images/mascots/heart-mascot-celebrating.png" 
                            alt="Success!" 
                            className="w-20 h-24 mx-auto mb-3 object-contain"
                          />
                          <h3 className="text-xl font-bold mb-2">Excellent Work! 🎉</h3>
                          <p className="text-green-100">You've mastered this step!</p>
                          <div className="mt-4 bg-white/20 text-white px-4 py-2 rounded-full text-sm font-semibold inline-block">
                            +5 XP Earned
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default InteractiveAlgorithmFlow;