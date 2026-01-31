import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  ArrowLeft, 
  ArrowRight, 
  ChevronLeft,
  ChevronRight,
  Play,
  CheckCircle,
  Award,
  Gem,
  Clock,
  User,
  AlertTriangle,
  Shield,
  Target,
  Stethoscope,
  Lock,
  Crown
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { procedureVideoService } from '@/services/procedureVideoService';
import { icuProcedureService, calculateICURewards } from '@/services/icuProcedureService';
import { icuPurchaseService } from '@/services/icuPurchaseService';
import { ICUProcedureUnlockModal } from '@/components/ICUProcedureUnlockModal';
import { useAuth } from '@/hooks/useAuth';
import { useRewardStore } from '@/stores/rewardStore';
import { useGameState } from '@/hooks/useGameState';
import { toast } from '@/components/ui/use-toast';

// YouTube IFrame API type declarations
declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

interface ICUProcedureViewerProps {
  procedureId: number;
  onBack?: () => void;
  onComplete?: () => void;
}

// ============================================
// MASTER EXPERT VIDEO URLS
// ============================================
// These YouTube videos demonstrate FULL real-world procedure execution
// NOT step videos - these are the final authority/demonstration stage
// Each procedure has exactly ONE master video
const EXPERT_VIDEO_URLS: { [procedureId: number]: string } = {
  1: 'rQYmyDQsxF4',  // Central Line Insertion
  2: '4pbHjRdNatU',  // Arterial Line Placement
  3: 'zMMjI86QJNA',  // Endotracheal Intubation
  4: '8AHCXC7ETes',  // Chest Tube Insertion
  5: '7gwyz2bsA_Q',  // Lumbar Puncture
  6: 'amzsLbggoqE',  // Advanced Intubation
  7: 'WiFTcqfr9Zg',  // Paracentesis
  8: '2yP2uB4v6QY',  // Thoracentesis
  9: '3g00zKpvU-w',  // Pericardiocentesis
  10: 'uaB3hqg7ssg', // Femoral Line Placement
  11: 'PtNjiJNBvto', // Cardioversion / Defibrillation
  12: 'rbahe710A5s', // Ryle's Tube Insertion
  13: '7zVlrb04KX8'  // STEMI Recognition
};

// Procedure Data (actual filenames from /public/images/icu-procedure-cover/)
const ICU_PROCEDURES = [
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

// Enhanced procedure data structure for phase-based learning
const generateProcedureData = (procedureId: number, videoUrls: { [stepNumber: number]: string } = {}) => {
  const procedure = ICU_PROCEDURES.find(p => p.id === procedureId);
  if (!procedure) return null;

  // Fallback video URLs if no uploaded videos exist
  const getVideoUrl = (stepNumber: number) => {
    return videoUrls[stepNumber] || `https://videos.ecgkid.com/procedures/placeholder/step-${stepNumber.toString().padStart(2, '0')}.mp4`;
  };

  return {
    ...procedure,
    prepZone: {
      seriousnessMessage: "This is a critical ICU procedure requiring precision and sterile technique.",
      indications: [
        "Central venous access needed",
        "Hemodynamic monitoring required", 
        "Large bore IV access needed",
        "Poor peripheral access"
      ],
      contraindications: [
        "Infection at insertion site",
        "Severe coagulopathy",
        "Anatomical distortion",
        "Patient unable to cooperate"
      ],
      safetyWarning: "Always use ultrasound guidance and maintain sterile technique throughout."
    },
    procedureSteps: [
      {
        stepNumber: 1,
        title: "Patient Positioning",
        videoUrl: getVideoUrl(1),
        whatToDo: "Position patient in Trendelenberg and turn head away from insertion site",
        whyItMatters: "Trendelenberg position increases venous pressure and reduces air embolism risk",
        clinicalPearl: "💡 15° Trendelberg is optimal - more can compromise breathing"
      },
      {
        stepNumber: 2,
        title: "Sterile Preparation",
        videoUrl: getVideoUrl(2),
        whatToDo: "Don full sterile gear and prepare large sterile field with chlorhexidine",
        whyItMatters: "Large sterile field prevents contamination during wire manipulation",
        clinicalPearl: "💡 Use chlorhexidine for superior antimicrobial coverage"
      },
      {
        stepNumber: 3,
        title: "Ultrasound Guidance",
        videoUrl: getVideoUrl(3),
        whatToDo: "Identify vein with ultrasound and mark optimal insertion point",
        whyItMatters: "Ultrasound reduces complications by 50% compared to landmark technique",
        clinicalPearl: "💡 Compress to distinguish vein from artery - veins collapse easily"
      },
      {
        stepNumber: 4,
        title: "Local Anesthesia",
        videoUrl: getVideoUrl(4),
        whatToDo: "Infiltrate skin and deeper tissues with 1% lidocaine",
        whyItMatters: "Adequate anesthesia prevents patient movement during insertion",
        clinicalPearl: "💡 Aspirate before injecting to avoid intravascular administration"
      },
      {
        stepNumber: 5,
        title: "Needle Insertion",
        videoUrl: getVideoUrl(5),
        whatToDo: "Insert needle with ultrasound guidance until dark venous blood flows freely",
        whyItMatters: "Free-flowing dark blood confirms venous access (not arterial)",
        clinicalPearl: "💡 Maintain negative pressure on syringe while advancing needle"
      },
      {
        stepNumber: 6,
        title: "Wire Insertion",
        videoUrl: getVideoUrl(6),
        whatToDo: "Thread guidewire through needle, advance 15-20cm with J-tip leading",
        whyItMatters: "J-tip design prevents vessel perforation during wire advancement",
        clinicalPearl: "💡 Never force the wire - if resistance, check wire position"
      },
      {
        stepNumber: 7,
        title: "Catheter Placement",
        videoUrl: getVideoUrl(7),
        whatToDo: "Dilate tract, thread catheter over wire, remove wire and confirm placement",
        whyItMatters: "Proper depth prevents tip malposition and reduces arrhythmia risk",
        clinicalPearl: "💡 Aspirate all lumens and flush with saline to confirm function"
      }
    ],
    decisionChecks: [
      {
        scenario: "During ultrasound assessment, you see the vessel is thrombosed. What should you do?",
        options: [
          "Proceed with insertion anyway",
          "Choose an alternative site",
          "Use a larger needle",
          "Apply more pressure"
        ],
        correctIndex: 1,
        explanation: "A thrombosed vessel cannot accommodate a central line. Choose an alternative site.",
        reasoning: "Safety first - compromised vessels increase complication risk."
      },
      {
        scenario: "The patient becomes agitated during the procedure. Your next step?",
        options: [
          "Continue quickly to finish",
          "Increase sedation if safe",
          "Restrain the patient",
          "Abort the procedure"
        ],
        correctIndex: 1,
        explanation: "Patient cooperation is essential for sterile technique and safety.",
        reasoning: "Agitation compromises sterility and increases complications."
      },
      {
        scenario: "You get a flash of bright red blood. This indicates:",
        options: [
          "Successful venous access",
          "Arterial puncture",
          "Normal procedure finding",
          "Equipment malfunction"
        ],
        correctIndex: 1,
        explanation: "Bright red pulsatile blood indicates arterial puncture requiring immediate management.",
        reasoning: "Recognition and proper management of arterial puncture is critical."
      }
    ],
    expertVideo: {
      title: "🎥 Expert Demonstration",
      description: "Watch how this procedure is performed in real clinical settings.",
      // Use the actual YouTube video ID from the mapping
      videoId: EXPERT_VIDEO_URLS[procedureId] || 'dQw4w9WgXcQ',
      // Construct the embed URL with proper parameters
      videoUrl: `https://www.youtube.com/embed/${EXPERT_VIDEO_URLS[procedureId] || 'dQw4w9WgXcQ'}?enablejsapi=1&rel=0&modestbranding=1&playsinline=1`,
      reassuranceText: "You've learned the steps. Now see how experts execute it end-to-end.",
      keyPoints: [
        "Complete procedure workflow",
        "Real-world clinical execution",
        "Expert technique and decision-making"
      ]
    }
  };
};

type ProcedurePhase = 'prep' | 'steps' | 'test' | 'observe' | 'completion';

const PHASE_LABELS = {
  prep: 'Prep',
  steps: 'Steps', 
  test: 'Test',
  observe: 'Observe',
  completion: 'Complete'
};

export const ICUProcedureViewer: React.FC<ICUProcedureViewerProps> = ({
  procedureId,
  onBack,
  onComplete
}) => {
  const [currentPhase, setCurrentPhase] = useState<ProcedurePhase>('prep');
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [quizScore, setQuizScore] = useState(0);
  const [showQuizResults, setShowQuizResults] = useState(false);
  const [videoWatched, setVideoWatched] = useState(false);
  const [completedPhases, setCompletedPhases] = useState<ProcedurePhase[]>([]);
  
  // Expert video play tracking - user must initiate playback at least once
  const [expertVideoPlayed, setExpertVideoPlayed] = useState(false);
  
  // Additional state for phase-based workflow
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  
  // Video completion tracking for procedure steps
  const [watchedSteps, setWatchedSteps] = useState<Set<number>>(new Set());
  const [showWhyItMatters, setShowWhyItMatters] = useState<boolean>(false);
  
  // Video management
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoLoading, setIsVideoLoading] = useState(true);
  const [videoAspectRatio, setVideoAspectRatio] = useState<number>(16/9);
  
  // Dynamic video loading
  const [procedureVideos, setProcedureVideos] = useState<{ [stepNumber: number]: string }>({});
  const [videosLoading, setVideosLoading] = useState(true);
  
  // Scroll behavior for step navigation
  const [isScrolledDown, setIsScrolledDown] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  
  // ICU tracking and unlock system
  const { user } = useAuth();
  const [isProcedureUnlocked, setIsProcedureUnlocked] = useState(false);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [isCheckingUnlock, setIsCheckingUnlock] = useState(true);
  const [procedureProgress, setProcedureProgress] = useState<any>(null);

  // Load procedure videos on mount
  useEffect(() => {
    const loadProcedureVideos = async () => {
      if (!procedureId) return;
      
      try {
        setVideosLoading(true);
        const videoUrls = await procedureVideoService.getVideoUrlsForProcedure(procedureId);
        setProcedureVideos(videoUrls);
      } catch (error) {
        console.error('Error loading procedure videos:', error);
        // Fallback to placeholder videos if loading fails
        setProcedureVideos({});
      } finally {
        setVideosLoading(false);
      }
    };

    loadProcedureVideos();
  }, [procedureId]);

  // Check procedure unlock status
  useEffect(() => {
    const checkUnlockStatus = async () => {
      if (!user || !procedureId) return;
      
      // Procedure 1 is ALWAYS unlocked - no need to check
      if (procedureId === 1) {
        setIsProcedureUnlocked(true);
        setIsCheckingUnlock(false);
        
        // Still load progress data in background without blocking UI
        icuProcedureService.getUserProgress(user.uid)
          .then(setProcedureProgress)
          .catch(console.error);
        return;
      }
      
      setIsCheckingUnlock(true);
      try {
        const [isUnlocked, progress] = await Promise.all([
          icuProcedureService.isProcedureUnlocked(user.uid, procedureId),
          icuProcedureService.getUserProgress(user.uid)
        ]);
        
        setIsProcedureUnlocked(isUnlocked);
        setProcedureProgress(progress);
      } catch (error) {
        console.error('Error checking unlock status:', error);
        setIsProcedureUnlocked(false);
      } finally {
        setIsCheckingUnlock(false);
      }
    };

    checkUnlockStatus();
  }, [user, procedureId]);

  const procedureData = generateProcedureData(procedureId, procedureVideos);

  useEffect(() => {
    // Load saved progress
    const savedProgress = localStorage.getItem(`icu-procedure-${procedureId}`);
    if (savedProgress) {
      const progress = JSON.parse(savedProgress);
      setCompletedPhases(progress.completedPhases || []);
    }
  }, [procedureId]);

  // Auto-play video when step changes and auto-stop previous video
  useEffect(() => {
    if (currentPhase === 'steps' && videoRef.current) {
      const video = videoRef.current;
      
      // Reset video to start
      video.currentTime = 0;
      setIsVideoLoading(true);
      
      // Auto-play when video is ready
      const handleCanPlay = () => {
        setIsVideoLoading(false);
        video.play().catch(console.error);
      };
      
      // Update aspect ratio when metadata loads
      const handleLoadedMetadata = () => {
        if (video.videoWidth && video.videoHeight) {
          setVideoAspectRatio(video.videoWidth / video.videoHeight);
        }
      };
      
      video.addEventListener('canplay', handleCanPlay);
      video.addEventListener('loadedmetadata', handleLoadedMetadata);
      
      return () => {
        video.removeEventListener('canplay', handleCanPlay);
        video.removeEventListener('loadedmetadata', handleLoadedMetadata);
        // Stop video when component unmounts or step changes
        video.pause();
      };
    }
  }, [currentStep, currentPhase]);

  // Enhanced scroll behavior for step navigation
  useEffect(() => {
    if (currentPhase !== 'steps') return;
    
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollThreshold = 100;
      
      // Determine if user is scrolling down significantly
      if (currentScrollY > scrollThreshold && currentScrollY > lastScrollY) {
        setIsScrolledDown(true);
      } else if (currentScrollY < scrollThreshold || currentScrollY < lastScrollY - 50) {
        setIsScrolledDown(false);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY, currentPhase]);

  const savePhaseProgress = (phase: ProcedurePhase) => {
    const newCompletedPhases = [...completedPhases, phase];
    setCompletedPhases(newCompletedPhases);
    
    const progress = {
      completedPhases: newCompletedPhases,
      lastAccessed: new Date().toISOString()
    };
    localStorage.setItem(`icu-procedure-${procedureId}`, JSON.stringify(progress));
  };

  const getPhaseProgress = () => {
    const phases: ProcedurePhase[] = ['prep', 'steps', 'test', 'observe'];
    const currentIndex = phases.indexOf(currentPhase);
    return ((currentIndex + 1) / phases.length) * 100;
  };

  const handlePhaseComplete = async () => {
    if (!completedPhases.includes(currentPhase)) {
      savePhaseProgress(currentPhase);
    }

    // Auto-advance to next phase
    switch (currentPhase) {
      case 'prep':
        setCurrentPhase('steps');
        break;
      case 'steps':
        setCurrentPhase('test');
        break;
      case 'test':
        setCurrentPhase('observe');
        break;
      case 'observe':
        // Complete the procedure and handle rewards
        if (user) {
          try {
            const timeSpent = 900; // 15 minutes average (should be tracked from start)
            const finalQuizScore = (correctAnswers / (procedureData.decisionChecks?.length || 1)) * 100;
            
            // Complete the procedure (this will save to Firebase and track analytics)
            const rewards = await icuProcedureService.completeProcedure(user.uid, procedureId);
            
            // Add rewards to game state and show popup
            const { addReward } = useRewardStore.getState();
            const { gameState, addXP, addGems } = useGameState();
            
            // Get current XP/gems before adding rewards
            const currentXP = gameState.user?.xp || 0;
            const currentGems = gameState.user?.gems || 0;
            
            await addXP(rewards.xp, 'icu_procedure_completion');
            await addGems(rewards.gems, 'icu_procedure_completion');
            
            // Show reward popup with previous XP/gems values
            addReward('xp', rewards.xp, 'icu', currentXP);
            
            setTimeout(() => {
              addReward('gems', rewards.gems, 'icu', currentGems);
            }, 1000);
            
            // Check if this is the last procedure
            const isLastProcedure = procedureId === 13;
            
            toast({
              title: '🎉 Procedure Mastered!',
              description: isLastProcedure 
                ? `Earned ${rewards.xp} XP and ${rewards.gems} gems! You've completed all ICU procedures! 🏆`
                : `Earned ${rewards.xp} XP and ${rewards.gems} gems! Next procedure unlocks tomorrow.`,
              duration: 5000
            });

            if (rewards.achievement) {
              setTimeout(() => {
                toast({
                  title: '🏆 Achievement Unlocked!',
                  description: `You earned: ${rewards.achievement}`,
                  duration: 5000
                });
              }, 2000);
            }
          } catch (error) {
            console.error('Error completing procedure:', error);
            toast({
              title: 'Completion Error',
              description: 'Failed to record procedure completion. Please try again.',
              variant: 'destructive'
            });
          }
        }
        setCurrentPhase('completion');
        break;
    }
  };

  // Phase rendering methods
  const renderPrepZone = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 pt-24">
      <div className="max-w-md mx-auto px-4 pb-6">
        {/* Seriousness Message with ICU Mascot */}
        <Card className="mb-6 border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                <Stethoscope className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-blue-900 mb-1">Senior Resident Check-In</h3>
                <p className="text-sm text-blue-800 leading-relaxed">
                  {procedureData.prepZone.seriousnessMessage}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Indications */}
        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-gray-900">Indications</h3>
            </div>
            <ul className="space-y-2">
              {procedureData.prepZone.indications.map((indication, index) => (
                <li key={index} className="flex items-start gap-2 text-sm">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                  <span className="text-gray-700">{indication}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Contraindications */}
        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <h3 className="font-semibold text-gray-900">Contraindications</h3>
            </div>
            <ul className="space-y-2">
              {procedureData.prepZone.contraindications.map((contraindication, index) => (
                <li key={index} className="flex items-start gap-2 text-sm">
                  <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2 flex-shrink-0" />
                  <span className="text-gray-700">{contraindication}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Safety Warning */}
        <Card className="mb-6 border-amber-200 bg-amber-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-amber-600" />
              <h3 className="font-semibold text-amber-900">Safety Check</h3>
            </div>
            <p className="text-sm text-amber-800">{procedureData.prepZone.safetyWarning}</p>
          </CardContent>
        </Card>

        {/* Proceed Button */}
        <Button 
          onClick={handlePhaseComplete}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          size="lg"
        >
          Begin Procedure Steps
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );

  const renderProcedureSteps = () => {
    const currentStepData = procedureData.procedureSteps[currentStep];
    const isStepWatched = watchedSteps.has(currentStep);
    const allStepsWatched = watchedSteps.size === 7;
    
    // Phase steps for navigation
    const phaseSteps = ['Prep', 'Steps', 'Test', 'Observe', 'Complete'];
    const currentPhaseIndex = phaseSteps.findIndex(phase => phase.toLowerCase() === currentPhase);
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
        {/* Sticky Step Navigation Header with Glassmorphism */}
        <div className={cn(
          "fixed top-0 left-0 right-0 z-40 transition-all duration-300 ease-out",
          "bg-white/80 backdrop-blur-md border-b border-white/20",
          "shadow-sm shadow-black/5",
          isScrolledDown ? "py-2" : "py-3"
        )}>
          <div className="max-w-md mx-auto px-4">
            {/* Phase Navigation */}
            {!isScrolledDown ? (
              <div className="flex items-center justify-between mb-3">
                {phaseSteps.map((phase, index) => (
                  <div key={phase} className="flex items-center">
                    <div className={cn(
                      "flex items-center justify-center transition-all duration-200",
                      "w-8 h-8 rounded-full text-xs font-bold",
                      index === currentPhaseIndex
                        ? "bg-green-600 text-white scale-110 shadow-lg shadow-green-600/30"
                        : index < currentPhaseIndex
                        ? "bg-green-100 text-green-600"
                        : "bg-gray-100 text-gray-400"
                    )}>
                      {index + 1}
                    </div>
                    {index < phaseSteps.length - 1 && (
                      <div className={cn(
                        "w-8 h-0.5 mx-1 transition-colors duration-200",
                        index < currentPhaseIndex ? "bg-green-400" : "bg-gray-200"
                      )} />
                    )}
                  </div>
                ))}
              </div>
            ) : (
              /* Collapsed Progress Bar */
              <div className="w-full bg-gray-200 rounded-full h-1 mb-2">
                <div 
                  className="bg-gradient-to-r from-green-500 to-emerald-500 h-1 rounded-full transition-all duration-300"
                  style={{ width: `${((currentPhaseIndex + 1) / phaseSteps.length) * 100}%` }}
                />
              </div>
            )}
            
            {/* Current Step Indicator */}
            <div className={cn(
              "text-center transition-all duration-300",
              isScrolledDown ? "space-y-1" : "space-y-2"
            )}>
              <div className={cn(
                "font-medium text-green-600 transition-all duration-300",
                isScrolledDown ? "text-xs" : "text-sm"
              )}>
                STEP {currentStep + 1} of 7
              </div>
              {!isScrolledDown && (
                <h3 className="text-lg font-bold text-gray-900 truncate">
                  {currentStepData.title}
                </h3>
              )}
            </div>

            {/* Progress Dots - Hidden when collapsed on mobile */}
            <div className={cn(
              "flex justify-center gap-1.5 transition-all duration-300",
              isScrolledDown ? "mt-2 hidden sm:flex" : "mt-3",
              "sm:gap-2"
            )}>
              {Array.from({ length: 7 }, (_, index) => (
                <div
                  key={index}
                  className={cn(
                    "rounded-full transition-all duration-300",
                    isScrolledDown 
                      ? "w-1.5 h-1.5" 
                      : "w-2.5 h-2.5",
                    index === currentStep
                      ? "bg-green-600 scale-125 shadow-sm"
                      : watchedSteps.has(index)
                      ? "bg-green-400" 
                      : "bg-gray-300"
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Main Content with Safe Area Padding */}
        <div className={cn(
          "max-w-md mx-auto px-4 pb-6 transition-all duration-300",
          isScrolledDown ? "pt-20" : "pt-28"
        )}>
          {/* Responsive Video Player Card */}
          <Card className="mb-4">
            <CardContent className="p-0">
              <div className={cn(
                "bg-gray-900 rounded-lg overflow-hidden relative",
                "w-full max-w-full"
              )}>
                <div 
                  className="relative w-full"
                  style={{
                    aspectRatio: videoAspectRatio,
                    maxHeight: '70vh' // Prevent videos from being too tall on mobile
                  }}
                >
                  <video
                    ref={videoRef}
                    className="w-full h-full object-contain bg-black"
                    muted
                    loop
                    playsInline
                    controls
                    preload="metadata"
                    onLoadStart={() => setIsVideoLoading(true)}
                    onLoadedData={() => {
                      setIsVideoLoading(false);
                      // Mark step as watched when video loads
                      setWatchedSteps(prev => new Set([...prev, currentStep]));
                    }}
                    onError={() => {
                      setIsVideoLoading(false);
                      console.error('Video failed to load:', currentStepData.videoUrl);
                    }}
                  >
                    <source src={currentStepData.videoUrl} type="video/mp4" />
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-800 text-white">
                      <div className="text-center p-4">
                        <Play className="w-8 h-8 sm:w-12 sm:h-12 mx-auto mb-2" />
                        <p className="text-sm sm:text-base">Video not available</p>
                        <p className="text-xs text-gray-400 mt-1">Please check your connection</p>
                      </div>
                    </div>
                  </video>
                  
                  {/* Loading overlay */}
                  {isVideoLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                      <div className="text-white text-center">
                        <div className="w-6 h-6 sm:w-8 sm:h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                        <p className="text-xs sm:text-sm">Loading video...</p>
                      </div>
                    </div>
                  )}
                  
                  {/* Step number overlay - responsive positioning */}
                  <div className="absolute top-2 sm:top-3 left-2 sm:left-3 bg-black/70 text-white px-2 py-1 rounded-full text-xs font-medium">
                    {currentStep + 1}/7
                  </div>
                  
                  {/* Watched indicator - responsive positioning */}
                  {isStepWatched && (
                    <div className="absolute top-2 sm:top-3 right-2 sm:right-3 bg-green-500 text-white p-1 sm:p-1.5 rounded-full">
                      <CheckCircle className="w-3 h-3" />
                    </div>
                  )}
                  
                  {/* Aspect ratio indicator for debugging (remove in production) */}
                  <div className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded hidden sm:block">
                    {videoAspectRatio.toFixed(2)}:1
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Supporting Text */}
          <Card className="mb-6">
            <CardContent className="p-4">
              {/* What to do */}
              <div className="mb-3">
                <h4 className="text-sm font-semibold text-gray-900 mb-1">What to do</h4>
                <p className="text-sm text-gray-700">{currentStepData.whatToDo}</p>
              </div>
              
              {/* Why it matters - Collapsible */}
              {currentStepData.whyItMatters && (
                <div className="mb-3">
                  <button
                    onClick={() => setShowWhyItMatters(!showWhyItMatters)}
                    className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-gray-900"
                  >
                    <span>Why it matters</span>
                    <ChevronRight className={cn(
                      "w-3 h-3 transition-transform",
                      showWhyItMatters && "rotate-90"
                    )} />
                  </button>
                  {showWhyItMatters && (
                    <p className="text-xs text-gray-600 mt-1 pl-2 border-l-2 border-gray-200">
                      {currentStepData.whyItMatters}
                    </p>
                  )}
                </div>
              )}
              
              {/* Clinical Pearl */}
              {currentStepData.clinicalPearl && (
                <div className="bg-blue-50 border border-blue-200 rounded p-2">
                  <p className="text-xs text-blue-800">
                    {currentStepData.clinicalPearl}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => {
                // Stop current video
                if (videoRef.current) {
                  videoRef.current.pause();
                }
                setCurrentStep(Math.max(0, currentStep - 1));
                setShowWhyItMatters(false); // Reset collapsible state
              }}
              disabled={currentStep === 0}
              className="flex items-center gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Previous</span>
              <span className="sm:hidden">Prev</span>
            </Button>

            {currentStep < 6 ? (
              <Button
                onClick={() => {
                  // Stop current video
                  if (videoRef.current) {
                    videoRef.current.pause();
                  }
                  setCurrentStep(currentStep + 1);
                  setShowWhyItMatters(false); // Reset collapsible state
                }}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                <span className="hidden sm:inline">Next Step →</span>
                <span className="sm:hidden">Next →</span>
              </Button>
            ) : (
              <Button
                onClick={() => {
                  // Stop current video
                  if (videoRef.current) {
                    videoRef.current.pause();
                  }
                  handlePhaseComplete();
                }}
                disabled={!allStepsWatched}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
              >
                {allStepsWatched ? (
                  <>
                    <span className="hidden sm:inline">Decision Check</span>
                    <span className="sm:hidden">Check</span>
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                ) : (
                  <>
                    <span className="hidden sm:inline">Watch All Steps First</span>
                    <span className="sm:hidden">Watch All</span>
                    <Clock className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            )}
          </div>
          
          {/* Progress Message */}
          <div className="text-center mt-4">
            <p className="text-xs text-gray-600">
              {watchedSteps.size} of 7 steps completed
              {!allStepsWatched && " • Watch all videos to proceed"}
            </p>
          </div>
        </div>
      </div>
    );
  };

  const renderDecisionCheck = () => {
    const currentQuestion = procedureData.decisionChecks[currentQuestionIndex];
    
    if (showQuizResults) {
      const passed = (correctAnswers / procedureData.decisionChecks.length) >= 0.7;
      
      return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-50 pt-24 flex items-center justify-center">
          <div className="max-w-md mx-auto px-4">
            <Card>
              <CardContent className="p-8 text-center">
                <div className={cn(
                  "w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center",
                  passed ? "bg-green-100" : "bg-red-100"
                )}>
                  {passed ? (
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  ) : (
                    <AlertTriangle className="w-8 h-8 text-red-600" />
                  )}
                </div>
                
                <h2 className="text-xl font-bold mb-2">
                  {passed ? 'Safety Check Passed' : 'Review Needed'}
                </h2>
                
                <p className="text-gray-600 mb-6">
                  You got {correctAnswers} out of {procedureData.decisionChecks.length} correct.
                  {passed 
                    ? ' Ready for expert demonstration!'
                    : ' Please review the procedure steps before continuing.'
                  }
                </p>
                
                {passed ? (
                  <Button 
                    onClick={handlePhaseComplete}
                    className="w-full bg-green-600 hover:bg-green-700"
                    size="lg"
                  >
                    Watch Expert Video
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <Button 
                      onClick={() => {
                        setCurrentQuestionIndex(0);
                        setSelectedAnswer(null);
                        setShowExplanation(false);
                        setShowQuizResults(false);
                        setCorrectAnswers(0);
                      }}
                      className="w-full"
                    >
                      Retry Decision Check
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => {
                        setCurrentPhase('steps');
                        setCurrentStep(0);
                      }}
                      className="w-full"
                    >
                      Review Procedure Steps
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-50 pt-24">
        <div className="max-w-md mx-auto px-4 pb-6">
          {/* Progress */}
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Decision Check</span>
              <span>{currentQuestionIndex + 1} of {procedureData.decisionChecks.length}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestionIndex + 1) / procedureData.decisionChecks.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Question */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4 text-gray-900">
                {currentQuestion.scenario}
              </h3>

              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <Button
                    key={index}
                    variant={selectedAnswer === index ? "default" : "outline"}
                    className="w-full text-left justify-start p-4 h-auto"
                    onClick={() => setSelectedAnswer(index)}
                    disabled={showExplanation}
                  >
                    <span className="font-medium mr-3">{String.fromCharCode(65 + index)}.</span>
                    <span>{option}</span>
                  </Button>
                ))}
              </div>

              {selectedAnswer !== null && !showExplanation && (
                <Button 
                  onClick={() => setShowExplanation(true)}
                  className="w-full mt-4"
                >
                  Submit Answer
                </Button>
              )}

              {showExplanation && (
                <div className={cn(
                  "mt-4 p-4 rounded-lg",
                  selectedAnswer === currentQuestion.correctIndex
                    ? "bg-green-50 border border-green-200"
                    : "bg-red-50 border border-red-200"
                )}>
                  <div className="flex items-center gap-2 mb-2">
                    {selectedAnswer === currentQuestion.correctIndex ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                    )}
                    <span className="font-medium">
                      {selectedAnswer === currentQuestion.correctIndex ? 'Correct!' : 'Incorrect'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700">
                    {currentQuestion.explanation}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Continue Button */}
          {showExplanation && (
            <Button 
              onClick={() => {
                if (selectedAnswer === currentQuestion.correctIndex) {
                  setCorrectAnswers(prev => prev + 1);
                }
                
                if (currentQuestionIndex < procedureData.decisionChecks.length - 1) {
                  setCurrentQuestionIndex(prev => prev + 1);
                  setSelectedAnswer(null);
                  setShowExplanation(false);
                } else {
                  setShowQuizResults(true);
                }
              }}
              className="w-full bg-purple-600 hover:bg-purple-700"
              size="lg"
            >
              {currentQuestionIndex < procedureData.decisionChecks.length - 1 
                ? 'Next Question' 
                : 'View Results'
              }
            </Button>
          )}
        </div>
      </div>
    );
  };

  // ============================================
  // EXPERT VIDEO STAGE - MASTER DEMONSTRATION
  // ============================================
  // This stage reinforces learning after steps + quiz
  // Shows FULL real-world execution with expert commentary
  // User must press play at least once before completion
  // Full watch NOT mandatory - we track play initiation only
  const renderExpertVideo = () => {
    // YouTube Player API integration for play detection
    useEffect(() => {      
      // Load YouTube IFrame API if not already loaded
      if (!window.YT) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
      }
      
      // Initialize player when API is ready
      const initPlayer = () => {
        if (window.YT && window.YT.Player) {
          const player = new window.YT.Player('expert-video-player', {
            events: {
              'onStateChange': (event: any) => {
                // Detect when video starts playing (state = 1)
                if (event.data === window.YT.PlayerState.PLAYING && !expertVideoPlayed) {
                  setExpertVideoPlayed(true);
                  console.log('✅ Expert video play detected - completion now enabled');
                  toast({
                    title: '✅ Video Started',
                    description: 'You can complete the procedure after watching the key points.',
                    duration: 3000
                  });
                }
              }
            }
          });
        }
      };
      
      // Wait for API to load
      if (window.YT && window.YT.Player) {
        initPlayer();
      } else {
        window.onYouTubeIframeAPIReady = initPlayer;
      }
    }, [expertVideoPlayed]);
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50 pt-24">
        <div className="max-w-2xl mx-auto px-4 pb-24">
          {/* Stage Title & Purpose */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl mb-4 shadow-lg">
              <Crown className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              {procedureData.expertVideo.title}
            </h2>
            <p className="text-gray-600 text-lg mb-4">
              {procedureData.expertVideo.description}
            </p>
            <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-medium">
              <Shield className="w-4 h-4" />
              Final Learning Stage
            </div>
          </div>

          {/* YouTube Video Player - Responsive Embed */}
          <Card className="mb-6 overflow-hidden shadow-xl">
            <CardContent className="p-0">
              <div className="relative aspect-video bg-gray-900">
                {/* Embedded YouTube Player */}
                <iframe
                  id="expert-video-player"
                  className="w-full h-full"
                  src={procedureData.expertVideo.videoUrl}
                  title="Expert Procedure Demonstration"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
                
                {/* Play Detection Overlay - Hidden after first play */}
                {!expertVideoPlayed && (
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none flex items-end justify-center pb-6">
                    <div className="bg-white/95 backdrop-blur-sm rounded-xl px-6 py-3 shadow-lg">
                      <p className="text-sm font-medium text-gray-900 flex items-center gap-2">
                        <Play className="w-4 h-4 text-purple-600" />
                        Press play to continue
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Reassurance & Key Points */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Stethoscope className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-gray-700 leading-relaxed">
                    {procedureData.expertVideo.reassuranceText}
                  </p>
                </div>
              </div>

              {/* What You'll See */}
              <div className="space-y-2">
                <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Target className="w-4 h-4 text-purple-600" />
                  What You'll See:
                </h4>
                <ul className="space-y-2">
                  {procedureData.expertVideo.keyPoints.map((point, index) => (
                    <li key={index} className="flex items-start gap-2.5 text-sm">
                      <div className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-2 flex-shrink-0" />
                      <span className="text-gray-700">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Completion Button - Enabled ONLY after play */}
          <div className="space-y-3">
            <Button 
              onClick={handlePhaseComplete}
              disabled={!expertVideoPlayed}
              className={cn(
                "w-full text-white text-lg py-6 rounded-xl transition-all duration-300 shadow-lg",
                expertVideoPlayed
                  ? "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 hover:shadow-xl"
                  : "bg-gray-300 cursor-not-allowed opacity-60"
              )}
              size="lg"
            >
              {expertVideoPlayed ? (
                <>
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Complete Procedure
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              ) : (
                <>
                  <Clock className="w-5 h-5 mr-2" />
                  Play Video to Continue
                </>
              )}
            </Button>
            
            {/* Helper Text */}
            <p className="text-center text-sm text-gray-500">
              {expertVideoPlayed 
                ? '✨ Ready to complete! You\'ve mastered this procedure.' 
                : '⏯️ Start the video to unlock completion'}
            </p>
          </div>
        </div>
      </div>
    );
  };

  const renderCompletion = () => (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 pt-24 flex items-center justify-center">
      <div className="max-w-md mx-auto px-4">
        <Card>
          <CardContent className="p-8 text-center">
            {/* Celebration Animation */}
            <div className="relative mb-6">
              <div className="w-24 h-24 bg-green-100 rounded-full mx-auto flex items-center justify-center animate-pulse">
                <Award className="w-12 h-12 text-green-600" />
              </div>
              <div className="absolute -top-2 -right-2 text-2xl animate-bounce">🎉</div>
              <div className="absolute -top-2 -left-2 text-2xl animate-bounce delay-150">✨</div>
            </div>

            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Procedure Mastered!
            </h2>
            
            <p className="text-gray-600 mb-6">
              Excellent work completing {procedureData.name}. You've demonstrated clinical competency and are ready for real-world application.
            </p>

            {/* Rewards */}
            <div className="bg-green-50 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <span className="text-2xl">💎</span>
                  <span className="font-semibold">+250 Gems</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-2xl">⭐</span>
                  <span className="font-semibold">+500 XP</span>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            <div className="space-y-3">
              <Button 
                onClick={() => {
                  handleProcedureComplete();
                }}
                className="w-full bg-green-600 hover:bg-green-700"
                size="lg"
              >
                Return to ICU Hub
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              
              <p className="text-xs text-gray-500">
                Next procedure unlocks tomorrow at 6 AM
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const handleProcedureComplete = () => {
    // Mark procedure as completed in main ICU progress
    const icuProgress = JSON.parse(localStorage.getItem('icu-mode-progress') || '{}');
    const procedureIndex = procedureId - 1;
    
    if (!icuProgress.completedProcedures?.includes(procedureIndex)) {
      icuProgress.completedProcedures = [...(icuProgress.completedProcedures || []), procedureIndex];
      icuProgress.lastCompletedDate = new Date().toISOString().split('T')[0];
      localStorage.setItem('icu-mode-progress', JSON.stringify(icuProgress));
    }

    onComplete?.();
  };

  // Fixed slim header component
  const renderFixedHeader = () => (
    <div className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur border-b border-gray-200">
      <div className="max-w-md mx-auto px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="p-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          
          <div className="flex-1 text-center">
            <h1 className="text-sm font-semibold text-gray-900 truncate">
              {procedureData.name}
            </h1>
          </div>
          
          <div className="w-6"></div>
        </div>

        {/* Phase Progress Indicator */}
        <div className="flex items-center justify-between text-xs">
          {Object.entries(PHASE_LABELS).map(([phase, label], index) => (
            <div
              key={phase}
              className={cn(
                "flex flex-col items-center flex-1",
                index < Object.keys(PHASE_LABELS).length - 1 && "border-r border-gray-200"
              )}
            >
              <div
                className={cn(
                  "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium mb-1",
                  currentPhase === phase
                    ? "bg-blue-500 text-white"
                    : completedPhases.includes(phase as ProcedurePhase)
                    ? "bg-green-500 text-white" 
                    : "bg-gray-200 text-gray-600"
                )}
              >
                {completedPhases.includes(phase as ProcedurePhase) ? '✓' : index + 1}
              </div>
              <span className={cn(
                "text-xs font-medium",
                currentPhase === phase ? "text-blue-600" : "text-gray-500"
              )}>
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Error state check
  if (!procedureData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-50 flex items-center justify-center p-4">
        <Card>
          <CardContent className="p-8 text-center">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Procedure Not Found</h2>
            <p className="text-gray-600 mb-4">The requested procedure could not be loaded.</p>
            <Button onClick={onBack}>Go Back</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Main render with phase-based structure
  return (
    <div className="relative">
      {/* Loading Check */}
      {isCheckingUnlock && (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Checking access...</p>
          </div>
        </div>
      )}

      {/* Procedure Locked */}
      {!isCheckingUnlock && !isProcedureUnlocked && (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
          <div className="max-w-md mx-auto px-4 text-center">
            <div className="bg-white rounded-2xl p-8 shadow-xl">
              {/* Back Button - Positioned within locked view */}
              <div className="absolute top-4 left-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onBack}
                  className="bg-white/90 backdrop-blur-md shadow-md hover:bg-white"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
              </div>
              
              <Lock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Procedure Locked</h2>
              <p className="text-gray-600 mb-6">
                Complete the previous procedure or unlock early access to continue your ICU training.
              </p>
              
              <div className="space-y-3">
                <Button 
                  onClick={() => setShowUnlockModal(true)}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                >
                  <Crown className="w-4 h-4 mr-2" />
                  Unlock for ₹29
                </Button>
                
                <Button 
                  onClick={() => setShowUnlockModal(true)}
                  variant="outline"
                  className="w-full"
                >
                  View All Options
                </Button>
              </div>

              {procedureProgress && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">
                    Progress: {procedureProgress.completedProcedures.length} of 13 procedures completed
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Procedure Content - Only show if unlocked */}
      {!isCheckingUnlock && isProcedureUnlocked && (
        <>
          {renderFixedHeader()}
          
          {/* Phase Content */}
          {currentPhase === 'prep' && renderPrepZone()}
          {currentPhase === 'steps' && renderProcedureSteps()}
          {currentPhase === 'test' && renderDecisionCheck()}
          {currentPhase === 'observe' && renderExpertVideo()}
          {currentPhase === 'completion' && renderCompletion()}
        </>
      )}

      {/* Unlock Modal */}
      <ICUProcedureUnlockModal
        isOpen={showUnlockModal}
        onClose={() => setShowUnlockModal(false)}
        procedureId={procedureId}
        procedureName={procedureData.name}
        onPurchaseSuccess={(type, procId) => {
          // Refresh unlock status after purchase
          if (user) {
            icuProcedureService.isProcedureUnlocked(user.uid, procedureId)
              .then(setIsProcedureUnlocked);
          }
        }}
      />
    </div>
  );
};

export default ICUProcedureViewer;