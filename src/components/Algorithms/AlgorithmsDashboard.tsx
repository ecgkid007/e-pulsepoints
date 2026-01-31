/**
 * AlgorithmsDashboard Component
 * Main view for the 24 Life-Saving Algorithms module system
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
// import { useNavigate } from 'react-router-dom'; // Temporarily disabled
import { Activity, Filter, TrendingUp, ArrowLeft } from 'lucide-react';
import { useGameState } from '../../hooks/useGameState';
import { algorithmsService } from '../../services/algorithmsService';
import { useEnhancedSounds } from '../../hooks/useEnhancedSounds';
import { useUISounds } from '../../hooks/useUISounds';
import { toast } from '@/components/ui/use-toast';
import { CurrencyWarningPopup } from '@/components/CurrencyWarningPopup';
import AlgorithmCard from './AlgorithmCard';
import AlgorithmSignInPrompt from './AlgorithmSignInPrompt';
import HeartTracker from './HeartTracker';
import InteractiveAlgorithmFlow from './InteractiveAlgorithmFlow';
import QuizEngine from './QuizEngine';
import { useInterstitialAd } from '@/hooks/useInterstitialAd';
import type { AlgorithmModule, HeartSystem, UserAlgorithmStats, AlgorithmCategory } from '../../types/algorithmTypes';

// Enhanced wrapper component to provide algorithm data to proper components
const AlgorithmModuleViewer: React.FC<{ 
  module: AlgorithmModule; 
  onBack: () => void; 
  gameState: any;
  onInteractiveViewChange?: (isInteractive: boolean) => void;
}> = ({ module, onBack, gameState, onInteractiveViewChange }) => {
  const [activeView, setActiveView] = useState<'overview' | 'interactive' | 'quiz'>('overview');
  const { playSwooshSound } = useEnhancedSounds();

  // Notify parent when view changes to/from interactive
  useEffect(() => {
    if (onInteractiveViewChange) {
      onInteractiveViewChange(activeView === 'interactive');
    }
  }, [activeView, onInteractiveViewChange]);

  const handleBack = () => {
    playSwooshSound();
    onBack();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header with back button */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-2 md:p-3 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center gap-2 md:gap-3">
          <button
            onClick={handleBack}
            className="flex items-center gap-1 bg-white/20 hover:bg-white/30 px-2 py-1 md:px-3 md:py-2 rounded-lg transition-all text-sm md:text-base"
          >
            â† Back
          </button>
          <div>
            <h1 className="text-base md:text-xl font-bold">{module.title}</h1>
            <p className="text-xs md:text-sm text-blue-100 hidden md:block">{module.category} â€¢ {module.description}</p>
          </div>
        </div>
      </div>
      
      {/* Module content */}
      <div className="max-w-7xl mx-auto px-2 md:px-4 py-3 md:py-4">
        <AlgorithmDetailView 
          module={module} 
          gameState={gameState} 
          heartSystem={null}
          activeView={activeView}
          setActiveView={setActiveView}
          onInteractiveViewChange={onInteractiveViewChange}
        />
      </div>
    </div>
  );
};

// Enhanced algorithm detail view component with proper interactive components
const AlgorithmDetailView: React.FC<{ 
  module: AlgorithmModule; 
  gameState: any; 
  heartSystem: HeartSystem | null;
  activeView: 'overview' | 'interactive' | 'quiz';
  setActiveView: (view: 'overview' | 'interactive' | 'quiz') => void;
  onInteractiveViewChange?: (isInteractive: boolean) => void;
}> = ({ module, gameState, heartSystem, activeView, setActiveView }) => {
  const { playSwooshSound, playSuccessChime, playQuizStart, playClickSound } = useEnhancedSounds();
  const { showAdAfterQuiz } = useInterstitialAd();
  const [quizzesSinceLastAd, setQuizzesSinceLastAd] = useState(0);

  const handleTabChange = (view: 'overview' | 'interactive' | 'quiz') => {
    playSwooshSound();
    setActiveView(view);
  };

  const handleInteractiveComplete = () => {
    playSuccessChime();
    console.log('Interactive flow completed for:', module.title);
    // You can add progress tracking here
  };

  const handleQuizSubmit = async (answers: number[]) => {
    console.log('Quiz submitted for:', module.title, 'answers:', answers);
    
    // Show ad after every 3rd quiz completion
    const newQuizCount = quizzesSinceLastAd + 1;
    if (newQuizCount >= 3) {
      await showAdAfterQuiz();
      setQuizzesSinceLastAd(0);
    } else {
      setQuizzesSinceLastAd(newQuizCount);
    }
    
    // Calculate score and save progress
    let correctCount = 0;
    module.quiz.forEach((question, index) => {
      if (answers[index] === question.answerIndex) {
        correctCount++;
      }
    });
    const score = (correctCount / module.quiz.length) * 100;
    console.log('Quiz score:', score);
    
    // Track algorithm completion for daily tasks
    if (gameState.user?.id) {
      try {
        const { updateTaskProgress } = await import('../../services/daily-tasks.service');
        await updateTaskProgress({
          userId: gameState.user.id,
          type: 'algorithm_completed',
          context: {
            algorithmId: module.id.toString(),
            score: score
          },
          timestamp: new Date().toISOString()
        });
        console.log('âœ… Daily task progress updated for algorithm completion');
      } catch (error) {
        console.error('âŒ Failed to update daily task progress:', error);
      }
    }
  };

  const handleNavigateToQuiz = () => {
    setActiveView('quiz');
  };

  return (
    <div className="space-y-3 md:space-y-4">
      {/* Tab Navigation */}
      <div className="bg-white rounded-lg shadow-md p-1">
        <div className="flex space-x-1">
          {[
            { id: 'overview', label: 'Overview', shortLabel: 'Info', icon: 'ðŸ“‹' },
            { id: 'interactive', label: 'Interactive Flow', shortLabel: 'Practice', icon: 'ðŸŽ¯' },
            { id: 'quiz', label: 'Quiz', shortLabel: 'Quiz', icon: 'â“' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id as any)}
              className={`flex-1 flex items-center justify-center gap-1 px-2 md:px-3 py-1.5 md:py-2 rounded-lg font-semibold transition-all text-xs md:text-sm ${
                activeView === tab.id
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span className="text-base sm:text-lg">{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.shortLabel}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {activeView === 'overview' && (
          <div className="p-3 md:p-4 space-y-3 md:space-y-4">
            {/* Algorithm Title and Description */}
            <div className="text-center mb-3">
              <h3 className="text-lg md:text-xl font-bold mb-2 text-gray-800">{module.title}</h3>
              <p className="text-sm md:text-base text-gray-600 max-w-2xl mx-auto">{module.description}</p>
            </div>

            {/* YouTube Video - Main Focus */}
            {module.youtubeLink && (
              <div className="mb-8">
                <div className="bg-gradient-to-r from-red-50 to-pink-50 p-6 rounded-xl shadow-lg border border-red-100">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-red-500 text-white p-2 rounded-lg">
                      <span className="text-xl">ðŸŽ¥</span>
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-gray-800">Training Video</h4>
                      <p className="text-gray-600">Watch this comprehensive tutorial to master the algorithm</p>
                    </div>
                  </div>
                  
                  {/* YouTube Embed */}
                  <div className="aspect-video w-full rounded-lg overflow-hidden shadow-md bg-gray-900">
                    <iframe
                      src={module.youtubeLink.replace('youtu.be/', 'youtube.com/embed/').replace('watch?v=', 'embed/')}
                      title={`${module.title} Training Video`}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    ></iframe>
                  </div>
                  
                  {/* Fallback Link */}
                  <div className="mt-4 text-center">
                    <a 
                      href={module.youtubeLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-red-600 hover:text-red-800 font-semibold transition-colors"
                    >
                      <span>Watch on YouTube</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              <div className="bg-blue-50 p-3 rounded-lg text-center border border-blue-100">
                <div className="text-xl md:text-2xl font-bold text-blue-600">{module.scenarioSteps?.length || 0}</div>
                <div className="text-xs md:text-sm text-blue-700">Steps</div>
              </div>
              <div className="bg-green-50 p-3 rounded-lg text-center border border-green-100">
                <div className="text-xl md:text-2xl font-bold text-green-600">{module.flashcards?.length || 0}</div>
                <div className="text-xs md:text-sm text-green-700">Key Points</div>
              </div>
              <div className="bg-purple-50 p-3 rounded-lg text-center border border-purple-100">
                <div className="text-xl md:text-2xl font-bold text-purple-600">{module.quiz?.length || 0}</div>
                <div className="text-xs md:text-sm text-purple-700">Questions</div>
              </div>
              <div className="bg-orange-50 p-3 rounded-lg text-center border border-orange-100">
                <div className="text-base md:text-2xl font-bold text-orange-600">{module.category}</div>
                <div className="text-xs md:text-sm text-orange-700">Category</div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-row gap-2 justify-center mb-3">
              <button
                onClick={() => {
                  playClickSound();
                  setActiveView('interactive');
                }}
                className="flex-1 max-w-[140px] md:max-w-xs bg-gradient-to-r from-green-500 to-blue-500 text-white px-3 py-2 md:px-4 md:py-2.5 rounded-lg font-semibold text-xs md:text-sm hover:shadow-lg transition-all duration-200"
              >
                <span className="text-sm mr-1">ðŸŽ¯</span>
                Practice
              </button>
              <button
                onClick={() => {
                  playQuizStart();
                  setActiveView('quiz');
                }}
                className="flex-1 max-w-[140px] md:max-w-xs bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-2 md:px-4 md:py-2.5 rounded-lg font-semibold text-xs md:text-sm hover:shadow-lg transition-all duration-200"
              >
                <span className="text-sm mr-1">â“</span>
                Quiz
              </button>
            </div>

            {/* Learning Objectives Preview */}
            {module.flashcards && module.flashcards.length > 0 && (
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                <h4 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-blue-500">ðŸ“š</span>
                  What You'll Learn
                </h4>
                <div className="grid md:grid-cols-2 gap-3">
                  {module.flashcards.slice(0, 6).map((card, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-white rounded-lg border border-gray-100">
                      <div className="bg-blue-100 text-blue-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                        {index + 1}
                      </div>
                      <div>
                        <h5 className="font-semibold text-gray-800 text-sm">{card.term}</h5>
                        <p className="text-gray-600 text-xs mt-1 line-clamp-2">{card.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
                {module.flashcards.length > 6 && (
                  <p className="text-gray-500 text-sm mt-3 text-center">
                    +{module.flashcards.length - 6} more learning points in interactive mode
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {activeView === 'interactive' && (
          <div className="h-[500px] md:h-[600px]">
            {module.scenarioSteps && module.scenarioSteps.length > 0 ? (
              <InteractiveAlgorithmFlow
                steps={module.scenarioSteps}
                algorithmId={module.id}
                onComplete={handleInteractiveComplete}
                onNavigateToQuiz={handleNavigateToQuiz}
              />
            ) : (
              <div className="p-6 text-center">
                <div className="bg-yellow-50 p-8 rounded-lg border-l-4 border-yellow-400">
                  <h4 className="font-semibold text-yellow-800 mb-2">Interactive Flow Coming Soon</h4>
                  <p className="text-yellow-700">
                    Interactive scenarios for this algorithm are currently being developed.
                    Please check back soon for hands-on learning experiences!
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {activeView === 'quiz' && (
          <div className="p-2 md:p-4">
            {module.quiz && module.quiz.length > 0 ? (
              <QuizEngine
                questions={module.quiz}
                passingScore={module.passingScore || 70}
                onSubmit={handleQuizSubmit}
                heartsAvailable={heartSystem?.currentHearts || 5}
                onPurchaseHearts={() => console.log('Purchase hearts requested')}
              />
            ) : (
              <div className="text-center py-8">
                <div className="bg-yellow-50 p-8 rounded-lg border-l-4 border-yellow-400">
                  <h4 className="font-semibold text-yellow-800 mb-2">Quiz Coming Soon</h4>
                  <p className="text-yellow-700">
                    Quiz questions for this algorithm are currently being developed.
                    For now, review the interactive flow and key learning points.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

interface AlgorithmsDashboardProps {
  onShowLogin?: () => void;
  onBack?: () => void;
  onModuleView?: (isViewing: boolean) => void;
  onInteractiveViewChange?: (isInteractive: boolean) => void;
}

const AlgorithmsDashboard: React.FC<AlgorithmsDashboardProps> = ({ onShowLogin, onBack, onModuleView, onInteractiveViewChange }) => {
  console.log('🚀 AlgorithmsDashboard: Component rendered/mounted');
  const { gameState, loseHeart, showHeartShop } = useGameState();
  const { playClickSound, playSwooshSound, playPopSound } = useEnhancedSounds();
  const { playRewardSound } = useUISounds();
  const { showAdAfterQuiz } = useInterstitialAd();
  // const navigate = useNavigate(); // Temporarily disabled - router context issue
  
  const [modules, setModules] = useState<AlgorithmModule[]>([]);
  // Removed: heartSystem state - now using gameState.user.hearts globally
  const [stats, setStats] = useState<UserAlgorithmStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<AlgorithmCategory | 'All'>('All');
  const [selectedModule, setSelectedModule] = useState<AlgorithmModule | null>(null);
  const [showCurrencyWarning, setShowCurrencyWarning] = useState(false);
  const [quizzesSinceLastAd, setQuizzesSinceLastAd] = useState(0);

  // Notify parent when module view changes
  useEffect(() => {
    if (onModuleView) {
      onModuleView(selectedModule !== null);
    }
  }, [selectedModule, onModuleView]);

  console.log('ðŸ“Š AlgorithmsDashboard: Current state - modules:', modules.length, 'loading:', loading);

  const categories: (AlgorithmCategory | 'All')[] = ['All', 'BLS', 'ACLS', 'Airway', 'Pulmonary', 'Procedures', 'Toxicology'];

  useEffect(() => {
    loadData();
  }, [gameState.user]);

  const loadData = async () => {
    const userId = gameState.user ? gameState.user.id : '';
    
    
    console.log('ðŸ” AlgorithmsDashboard: ============ LOAD DATA START ============');
    console.log('ðŸ” AlgorithmsDashboard: gameState.user:', gameState.user);
    console.log('ðŸ” AlgorithmsDashboard: userId:', userId);
    
    
    
    if (userId.startsWith("guest-")) {
      console.log('âš ï¸ AlgorithmsDashboard: âœ… GUEST USER DETECTED - Not a real Firebase user');
      console.log('âš ï¸ AlgorithmsDashboard: âœ… Should show sign-in prompt only');
      // Clear any cached data for guest users
      algorithmsService.clearCache();
      // Set empty modules immediately for guest users
      setModules([]);
      setLoading(false);
      return; // Don't try to load anything for guest users
    } else {
      console.log('âœ… AlgorithmsDashboard: REAL AUTHENTICATED USER - userId:', userId);
    }

    try {
      setLoading(true);
      console.log('ðŸ”„ AlgorithmsDashboard: Loading data for user (or guest):', userId || 'guest');
      console.log('ðŸ”„ AlgorithmsDashboard: gameState.user exists:', !!gameState.user);

      // Skip validation for guest users (causes Firebase errors)
      if (gameState.user) {
        const validation = await algorithmsService.validateAllModules();
        if (!validation.valid) {
          console.warn('âš ï¸ Algorithm module validation issues:', validation.issues);
        }
      } else {
        console.log('âš ï¸ AlgorithmsDashboard: Skipping validation for guest user');
      }

      const modulesPromise = algorithmsService.getAlgorithms(userId);
      const statsPromise = gameState.user ? algorithmsService.getUserStats(userId) : Promise.resolve(null);

      const [modulesData, statsData] = await Promise.all([
        modulesPromise,
        statsPromise
      ]);
      
      // Use global heart system from gameState instead of separate algorithmsService
      const currentHearts = gameState.user?.hearts ?? 5;

      console.log('âœ… AlgorithmsDashboard: Loaded', modulesData.length, 'modules');
      console.log('âœ… AlgorithmsDashboard: Is guest user?', !gameState.user);
      console.log('âœ… AlgorithmsDashboard: modulesData array:', modulesData);
      console.log('âœ… AlgorithmsDashboard: About to call setModules with', modulesData.length, 'modules');
      
      if (modulesData.length > 0) {
        console.log('ðŸ“Š AlgorithmsDashboard: First 3 modules:', modulesData.slice(0, 3).map(m => ({ id: m.id, title: m.title, unlocked: m.unlocked })));
        console.log('âŒ ERROR: Guest user should NOT receive modules!');
      } else {
        console.log('âœ… CORRECT: No modules returned - will show sign-in prompt for guest user');
      }
      
      setModules(modulesData);
      console.log('âœ… AlgorithmsDashboard: setModules called');
      console.log('ðŸ’– AlgorithmsDashboard: Using global hearts:', currentHearts);
      if (statsData) setStats(statsData as any);
    } catch (error) {
      console.error('âŒ AlgorithmsDashboard: Error loading data:', error);
      console.error('âŒ No fallback available - showing empty state');
      
      // No fallback for anyone - show empty state (sign-in prompt for guests, error message for authenticated)
      setModules([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchaseHearts = async () => {
    if (!gameState.user) return;

    try {
      playRewardSound();
      // TODO: Integrate with Google Play Billing
      // For now, show alert
      alert('Heart purchase integration with Google Play Store coming soon!');
      
      // Placeholder for actual purchase flow:
      // const updatedHearts = await algorithmsService.purchaseHearts(gameState.user.id, playStoreOrderId);
      // setHeartSystem(updatedHearts);
    } catch (error) {
      console.error('Error purchasing hearts:', error);
      alert('Failed to purchase hearts. Please try again.');
    }
  };

  const handleModuleClick = async (module: AlgorithmModule) => {
    console.log('ðŸ” AlgorithmsDashboard: Module clicked:', module.title);
    
    // Check hearts BEFORE accessing module (unified system)
    const currentHearts = gameState.user?.hearts ?? 5;
    console.log('ðŸ’– AlgorithmsDashboard: Current hearts before access:', currentHearts);
    
    if (!gameState.isGuestUser && currentHearts <= 0) {
      console.log('âŒ Cannot access module - no hearts remaining');
      setShowCurrencyWarning(true);
      return;
    }
    
    // Check if user can access this module (unlocked)
    const accessResult = await algorithmsService.canAccessModule(String(module.id), gameState.user?.id || '');
    
    if (!accessResult.canAccess) {
      alert(accessResult.reason || 'Cannot access this module');
      return;
    }
    
    // Navigate to module detail view within the dashboard FIRST
    // This ensures module unlocks even if it's the user's last heart
    setSelectedModule(module);
    
    // If module requires heart, lose one heart using global system
    if (accessResult.reason === 'Using hearts for access' && loseHeart) {
      console.log('💔 Consuming 1 heart for module access');
      await loseHeart();
      
      // Check if hearts reached 0 after loss
      const heartsAfterLoss = (gameState.user?.hearts ?? 5) - 1;
      if (heartsAfterLoss <= 0 && showHeartShop) {
        console.log('🚨 Hearts depleted after module access - showing shop modal');
        // Show shop but DON'T return - module is already set
        showHeartShop();
      }
    }
  };

  const filteredModules = selectedCategory === 'All'
    ? modules
    : modules.filter(m => m.category === selectedCategory);

  // Debug: Log the filtered modules being rendered
  console.log('ðŸ“Š AlgorithmsDashboard: Rendering with filteredModules:', filteredModules.length, 'Category:', selectedCategory);

  // If a module is selected, show the module detail page
  if (selectedModule) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <AlgorithmModuleViewer 
          module={selectedModule} 
          onBack={() => setSelectedModule(null)}
          gameState={gameState}
          onInteractiveViewChange={onInteractiveViewChange}
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ 
              scale: [1, 1.07, 1],
              opacity: [0.7, 1, 0.7]
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="inline-flex flex-col items-center gap-4 px-8 py-6 bg-white rounded-2xl shadow-xl"
            style={{
              boxShadow: '0 4px 30px rgba(59, 130, 246, 0.2), 0 0 50px rgba(147, 51, 234, 0.15)'
            }}
          >
            <div className="relative">
              {/* Animated icon with pulse */}
              <motion.div
                animate={{ 
                  rotate: [0, 5, -5, 0],
                  scale: [1, 1.1, 1]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <Activity className="w-16 h-16 text-blue-600" />
              </motion.div>
              {/* Glowing ring */}
              <div className="absolute inset-0 bg-blue-200/30 rounded-full blur-xl animate-pulse" />
            </div>
            <div className="space-y-1">
              <p className="text-gray-800 text-lg font-semibold">Loading algorithms...</p>
              <p className="text-gray-500 text-sm">Preparing ECG decision tools</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // Note: Empty modules are handled in the main render below
  // Guest users will see sign-in prompt, authenticated users will see error message

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 pb-20">
      {/* Header - Compact style matching ECG Simulator */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg">
        <div className="flex items-center justify-between p-2 md:p-3">
          {onBack && (
            <button
              onClick={() => {
                playClickSound();
                onBack();
              }}
              className="p-1.5 md:p-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-lg hover:bg-white/20 transition-all duration-300"
            >
              <ArrowLeft className="h-4 w-4 md:h-5 md:w-5" />
            </button>
          )}
          
          <h1 className="text-sm md:text-base font-bold text-white flex items-center gap-1.5">
            <Activity className="w-4 h-4 md:w-5 md:h-5" />
            24 Algorithms
          </h1>
          
          <div className="w-8 md:w-10"></div> {/* Spacer for centering */}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-2 md:px-3 py-2 md:py-3">
        {/* Only show stats, hearts, and filters for authenticated users with modules */}
        {gameState.user && modules.length > 0 && (
          <>
            {/* Stats Overview */}
            {stats && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            <div className="bg-white rounded-lg shadow-md p-3 border-l-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Completed</p>
                  <p className="text-xl md:text-2xl font-bold text-blue-600">
                    {stats.totalModulesCompleted}/24
                  </p>
                </div>
                <TrendingUp className="w-6 h-6 md:w-8 md:h-8 text-blue-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-3 border-l-4 border-green-500">
              <div>
                <p className="text-xs text-gray-600">Unlocked</p>
                <p className="text-xl md:text-2xl font-bold text-green-600">
                  {stats.totalModulesUnlocked}/24
                </p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-3 border-l-4 border-purple-500">
              <div>
                <p className="text-xs text-gray-600">Average Score</p>
                <p className="text-xl md:text-2xl font-bold text-purple-600">
                  {stats.averageScore}%
                </p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-3 border-l-4 border-orange-500">
              <div>
                <p className="text-xs text-gray-600">Quiz Attempts</p>
                <p className="text-xl md:text-2xl font-bold text-orange-600">
                  {stats.totalQuizAttempts}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Heart System - Using Global Hearts from gameState */}
        {!gameState.isGuestUser && gameState.user && (
          <div className="mb-6">
            <div className="bg-white rounded-lg shadow-md p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">â¤ï¸</span>
                  <div>
                    <p className="font-semibold text-gray-800">Hearts: {gameState.user.hearts ?? 5} / 5</p>
                    <p className="text-xs text-gray-500">Required for module access</p>
                  </div>
                </div>
                {(gameState.user.hearts ?? 5) <= 0 && (
                  <button
                    onClick={() => showHeartShop && showHeartShop()}
                    className="px-4 py-2 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all"
                  >
                    Get Hearts
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Category Filter */}
        <div className="bg-white rounded-lg shadow-md p-3 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Filter className="w-4 h-4 text-gray-600" />
            <h3 className="text-sm font-semibold text-gray-800">Filter</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => {
                  playPopSound();
                  setSelectedCategory(category);
                }}
                className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category}
                {category !== 'All' && stats && (
                  <span className="ml-2 text-xs opacity-75">
                    ({stats.categoriesCompleted[category as AlgorithmCategory]})
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
          </>
        )}

        {/* Modules Grid or Sign-in Prompt */}
        {filteredModules.length === 0 ? (
          <>
            {/* Show sign-in prompt for guest users, error message for others */}
            {(gameState.user?.id?.startsWith('guest-')) ? (
              <div className="max-w-2xl mx-auto">
                <AlgorithmSignInPrompt 
                  onSignIn={() => {
                    console.log('ðŸ” Algorithm Sign-in button clicked');
                    if (onShowLogin) {
                      onShowLogin();
                    } else {
                      console.warn('âš ï¸ onShowLogin callback not provided');
                    }
                  }}
                  guestModuleCount={0}
                  totalModuleCount={24}
                />
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-lg shadow-md">
                <Activity className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 text-lg font-semibold mb-2">No modules found</p>
                <p className="text-gray-500">
                  {selectedCategory === 'All' 
                    ? 'No modules available. Please check console for errors.' 
                    : `No modules in ${selectedCategory} category.`}
                </p>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 auto-rows-fr">
              {filteredModules.map(module => {
                // Create HeartSystem object from gameState
                const heartSystem = {
                  userId: gameState.user?.id || '',
                  currentHearts: gameState.user?.hearts ?? 0,
                  maxHearts: 5,
                  lastRegenerationTime: gameState.user?.heartsLastRestored || new Date().toISOString(),
                  nextRegenerationTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours from now
                  totalHeartsPurchased: 0,
                  lastPurchaseDate: null
                };
                
                return (
                  <div key={module.id} className="flex">
                    <AlgorithmCard
                      module={module}
                      heartSystem={heartSystem}
                      onClick={() => handleModuleClick(module)}
                    />
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Currency Warning Popup */}
      <CurrencyWarningPopup
        isOpen={showCurrencyWarning}
        onClose={() => setShowCurrencyWarning(false)}
        currencyType="hearts"
        required={1}
        current={gameState.user?.hearts ?? 0}
        context="Algorithm modules require hearts to access"
        onNavigateToShop={() => {
          setShowCurrencyWarning(false);
          if (showHeartShop && typeof showHeartShop === 'function') {
            showHeartShop();
          } else {
            window.location.hash = '#shop-hearts';
          }
        }}
        onNavigateToDailyTasks={() => {
          setShowCurrencyWarning(false);
          window.location.hash = '#daily-tasks';
        }}
      />
    </div>
  );
};

export default AlgorithmsDashboard;



