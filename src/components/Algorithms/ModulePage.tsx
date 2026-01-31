/**
 * ModulePage Component
 * Detail page for individual algorithm module with tabs for flowchart, flashcards, and quiz
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Youtube, BookOpen, GitBranch, ClipboardList, Heart, CheckCircle, Activity, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import { useGameState } from '../../hooks/useGameState';
import { useTaskProgress } from '../../hooks/useTaskProgress';
import { algorithmsService } from '../../services/algorithmsService';
import FlowchartViewer from './FlowchartViewer';
import InteractiveAlgorithmFlow from './InteractiveAlgorithmFlow';
import QuizEngine from './QuizEngine';
import HeartTracker from './HeartTracker';
import QuizSuccessModal from './QuizSuccessModal';
import { ShopModal } from '../ShopModal';
import type { AlgorithmModule, HeartSystem } from '../../types/algorithmTypes';

type TabType = 'overview' | 'interactive' | 'flashcards' | 'quiz';

const ModulePage: React.FC = () => {
  const { moduleId } = useParams<{ moduleId: string }>();
  const { gameState, addXP, addGems, handleShopPurchase, usePulsepoint, loseHeart, showHeartShop } = useGameState();
  const { trackAlgorithmCompletion } = useTaskProgress();
  const navigate = useNavigate();

  const [module, setModule] = useState<AlgorithmModule | null>(null);
  // Removed: heartSystem state - using gameState.user.hearts globally
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [loading, setLoading] = useState(true);
  const [currentFlashcard, setCurrentFlashcard] = useState(0);
  const [flashcardFlipped, setFlashcardFlipped] = useState(false);
  const [showSkipModal, setShowSkipModal] = useState(false);
  const [quizResult, setQuizResult] = useState<{ score: number; passed: boolean; heartsRemaining: number } | null>(null);
  const [showShopModal, setShowShopModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successModalData, setSuccessModalData] = useState<{ score: number; shouldAwardRewards: boolean; moduleUnlocked: boolean } | null>(null);

  // Helper function to convert YouTube URL to embed format
  const getYouTubeEmbedUrl = (url: string): string => {
    try {
      // Extract video ID from various YouTube URL formats
      let videoId = '';
      
      if (url.includes('youtu.be/')) {
        // Format: https://youtu.be/VIDEO_ID
        videoId = url.split('youtu.be/')[1].split('?')[0];
      } else if (url.includes('youtube.com/watch')) {
        // Format: https://www.youtube.com/watch?v=VIDEO_ID
        const urlParams = new URLSearchParams(url.split('?')[1]);
        videoId = urlParams.get('v') || '';
      } else if (url.includes('youtube.com/embed/')) {
        // Already in embed format
        return url;
      }
      
      // Return embed URL with parameters for better embedded experience
      return `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`;
    } catch (error) {
      console.error('Error parsing YouTube URL:', error);
      return url;
    }
  };

  useEffect(() => {
    loadModuleData();
  }, [moduleId, gameState.user]);

  const loadModuleData = async () => {
    if (!moduleId) {
      console.log('⚠️ ModulePage: Missing moduleId', { moduleId });
      setLoading(false);
      return;
    }

    // Wait for user authentication - don't load with empty/guest user
    const userId = gameState.user ? gameState.user.id : '';
    
    // If no user yet, keep loading state and wait
    if (!userId) {
      console.log('⏳ ModulePage: Waiting for user authentication...');
      return; // Don't set loading to false - keep showing loading spinner
    }

    try {
      setLoading(true);
      console.log('🔄 ModulePage: Loading module', moduleId, 'for user', userId);
      
      const moduleData = await algorithmsService.getModuleById(moduleId, userId);
      
      // Use global heart system from gameState
      const currentHearts = gameState.user?.hearts ?? 5;

      console.log('📦 ModulePage: Loaded module data:', JSON.stringify(moduleData, null, 2));
      console.log('💖 ModulePage: Using global hearts:', currentHearts);

      if (!moduleData) {
        console.log('⚠️ ModulePage: Module not found, redirecting to dashboard');
        navigate('/algorithms');
        return;
      }

      console.log(`🔍 ModulePage: Checking unlock status - moduleData.unlocked = ${moduleData.unlocked} (type: ${typeof moduleData.unlocked})`);
      
      if (!moduleData.unlocked) {
        console.log('🔒 ModulePage: Module is locked, redirecting');
        console.error('❌ LOCK ERROR: Module', moduleId, 'is locked. Module data:', JSON.stringify(moduleData, null, 2));
        alert('This module is locked. Complete the previous module first.');
        navigate('/algorithms');
        return;
      }

      console.log('✅ ModulePage: Setting module state');
      setModule(moduleData);
      // Removed: setHeartSystem - using gameState.user.hearts globally
    } catch (error) {
      console.error('❌ ModulePage: Error loading module:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFlowchartComplete = async () => {
    if (!gameState.user || !moduleId) return;
    await algorithmsService.markFlowchartViewed(moduleId, gameState.user.id);
  };

  const handleFlashcardsView = async () => {
    if (!gameState.user || !moduleId) return;
    await algorithmsService.markFlashcardsViewed(moduleId, gameState.user.id);
  };

  const handleQuizSubmit = async (answers: number[]) => {
    if (!gameState.user || !moduleId) return;

    try {
      const result = await algorithmsService.submitQuiz(moduleId, gameState.user.id, answers);
      
      // Award rewards ONLY if shouldAwardRewards is true (first-time completion)
      if (result.submission.passed && result.shouldAwardRewards) {
        console.log('🎁 First-time completion! Awarding rewards...');
        // Award 200 XP
        if (addXP) {
          await addXP(200, 'algorithm-quiz-completion');
        }
        
        // Award 50 Gems
        if (addGems) {
          await addGems(50, 'algorithm-quiz-completion');
        }
      } else if (result.submission.passed && !result.shouldAwardRewards) {
        console.log('✅ Quiz passed, but rewards already claimed on previous attempt');
      }
      
      // Reload module and heart data
      await loadModuleData();

      // Show success modal for passed quizzes
      if (result.submission.passed) {
        // Track algorithm completion for daily tasks
        try {
          const category = module?.category || 'cardiac';
          await trackAlgorithmCompletion(
            moduleId || '', 
            result.submission.score, 
            category as 'cardiac' | 'respiratory' | 'pediatric' | 'advanced'
          );
          console.log('✅ Daily task updated for algorithm completion:', moduleId, result.submission.score);
        } catch (taskError) {
          console.error('❌ Failed to update daily task for algorithm:', taskError);
          // Don't fail the whole completion if task tracking fails
        }
        
        setSuccessModalData({
          score: result.submission.score,
          shouldAwardRewards: result.shouldAwardRewards,
          moduleUnlocked: !!result.moduleUnlocked
        });
        setShowSuccessModal(true);
      } else {
        // Store quiz result and show skip modal
        setQuizResult({
          score: result.submission.score,
          passed: false,
          heartsRemaining: result.heartsRemaining
        });
        setShowSkipModal(true);
      }
    } catch (error) {
      console.error('Error submitting quiz:', error);
      alert('Failed to submit quiz. Please try again.');
    }
  };

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false);
    // Small delay for smooth animation before navigation
    setTimeout(() => {
      console.log('✅ Navigating to algorithms dashboard...');
      navigate('/', { state: { activeTab: 'algorithms' } });
    }, 300);
  };

  const handleSkipToNextModule = async () => {
    if (!gameState.user || !moduleId) return;

    try {
      const result = await algorithmsService.skipToNextModule(moduleId, gameState.user.id);
      
      if (result.success) {
        setShowSkipModal(false);
        await loadModuleData();
        alert(`✨ ${result.message}\n\nNext module unlocked!`);
      } else {
        alert(`❌ ${result.message}`);
      }
    } catch (error) {
      console.error('Error skipping to next module:', error);
      alert('Failed to skip to next module. Please try again.');
    }
  };

  const handlePurchaseHearts = async () => {
    if (!gameState.user) return;
    setShowShopModal(true);
  };

  const handleNextFlashcard = () => {
    if (!module) return;
    setFlashcardFlipped(false);
    setCurrentFlashcard((prev) => (prev + 1) % module.flashcards.length);
  };

  const handlePreviousFlashcard = () => {
    if (!module) return;
    setFlashcardFlipped(false);
    setCurrentFlashcard((prev) => (prev - 1 + module.flashcards.length) % module.flashcards.length);
  };

  if (loading) {
    console.log('🔄 ModulePage: Rendering loading state');
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center z-50">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">Loading Algorithm...</h3>
          <p className="text-gray-600">Preparing your learning experience</p>
        </div>
      </div>
    );
  }

  if (!module || !heartSystem) {
    console.log('⚠️ ModulePage: Module or heartSystem is null', { module: !!module, heartSystem: !!heartSystem });
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-red-50 via-pink-50 to-purple-50 flex items-center justify-center z-50">
        <div className="text-center bg-white rounded-2xl shadow-2xl border-[2.5px] border-red-400 p-8 max-w-md mx-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">❌</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">Module Not Found</h3>
          <p className="text-gray-600 mb-6">We couldn't load this algorithm module.</p>
          <button
            onClick={() => navigate('/algorithms')}
            className="w-full px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-200"
          >
            Back to Algorithms
          </button>
        </div>
      </div>
    );
  }

  console.log('✅ ModulePage: Rendering module page', module.title);

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'interactive', label: 'Interactive Learning', icon: <Activity className="w-4 h-4" /> },
    { id: 'flashcards', label: 'Flashcards', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'quiz', label: 'Quiz', icon: <ClipboardList className="w-4 h-4" /> }
  ];

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50 overflow-y-auto z-50">
      {/* Fullscreen Header with Back Button Only */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg sticky top-0 z-30">
        <div className="px-4 py-4">
          <div className="flex items-center gap-4">
            {/* Back Button */}
            <button
              onClick={() => navigate('/algorithms')}
              className="p-2 hover:bg-white/20 rounded-xl transition-all duration-200"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>

            {/* Module Info */}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-1 bg-white/20 backdrop-blur-sm rounded-lg text-xs font-bold uppercase tracking-wide">
                  {module.category}
                </span>
              </div>
              <h1 className="text-xl font-bold">{module.title}</h1>
            </div>

            {/* Heart Tracker */}
            <div className="flex-shrink-0">
              <HeartTracker heartSystem={heartSystem} onPurchase={handlePurchaseHearts} compact />
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-6">
        {/* Tabs Navigation */}
        <div className="max-w-4xl mx-auto mb-6">
          <div className="bg-white rounded-2xl shadow-xl border-[2.5px] border-gray-200 overflow-hidden">
            <div className="flex">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id === 'flashcards') handleFlashcardsView();
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 py-4 px-3 font-bold transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {React.cloneElement(tab.icon as React.ReactElement, { className: 'w-5 h-5' })}
                  <span className="hidden sm:inline text-sm">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="max-w-4xl mx-auto">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Header Card with Mascot */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative bg-white rounded-2xl shadow-xl border-[2.5px] border-blue-300 p-6 overflow-visible"
              >
                {/* Mascot */}
                <div className="absolute -top-8 -right-2 z-20">
                  <motion.div
                    initial={{ rotate: -20, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    transition={{ delay: 0.2, type: "spring" }}
                    className="w-20 h-20"
                  >
                    <img 
                      src="/images/mascots/heart-mascot-thinking.png"
                      alt="Module mascot"
                      className="w-full h-full object-contain drop-shadow-lg"
                    />
                  </motion.div>
                </div>

                <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 rounded-xl p-4 mb-4">
                  <p className="text-gray-700 text-base leading-relaxed">{module.description}</p>
                </div>
              </motion.div>
              
              {/* YouTube Video */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl shadow-xl border-[2.5px] border-purple-300 p-6"
              >
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <div className="p-2 bg-red-100 rounded-lg">
                    <Youtube className="w-5 h-5 text-red-600" />
                  </div>
                  Video Tutorial
                </h3>
                <div className="aspect-video bg-gray-900 rounded-xl overflow-hidden shadow-lg">
                  <iframe
                    width="100%"
                    height="100%"
                    src={getYouTubeEmbedUrl(module.youtubeLink)}
                    title={module.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </motion.div>

              {/* Module Info Stats */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="grid grid-cols-3 gap-3"
              >
                <motion.div
                  whileHover={{ scale: 1.05, y: -2 }}
                  className="bg-white border-[2.5px] border-blue-300 rounded-xl p-4 shadow-lg"
                >
                  <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 rounded-lg p-2 mb-2">
                    <p className="text-xs text-blue-700 font-bold uppercase tracking-wide">Steps</p>
                  </div>
                  <p className="text-3xl font-black text-blue-800">{module.flowchartSteps.length}</p>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.05, y: -2 }}
                  className="bg-white border-[2.5px] border-purple-300 rounded-xl p-4 shadow-lg"
                >
                  <div className="bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50 rounded-lg p-2 mb-2">
                    <p className="text-xs text-purple-700 font-bold uppercase tracking-wide">Cards</p>
                  </div>
                  <p className="text-3xl font-black text-purple-800">{module.flashcards.length}</p>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.05, y: -2 }}
                  className="bg-white border-[2.5px] border-green-300 rounded-xl p-4 shadow-lg"
                >
                  <div className="bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 rounded-lg p-2 mb-2">
                    <p className="text-xs text-green-700 font-bold uppercase tracking-wide">Quiz</p>
                  </div>
                  <p className="text-3xl font-black text-green-800">{module.quiz.length}</p>
                </motion.div>
              </motion.div>

              {module.score !== null && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white border-[2.5px] border-yellow-400 rounded-2xl p-6 shadow-xl"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="bg-gradient-to-r from-yellow-50 via-amber-50 to-orange-50 rounded-lg px-4 py-2 inline-block mb-2">
                        <p className="text-sm text-yellow-800 font-bold uppercase tracking-wide">Your Best Score</p>
                      </div>
                      <p className="text-5xl font-black text-yellow-800">{module.score}%</p>
                    </div>
                    {module.completed && (
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", delay: 0.5 }}
                        className="text-green-600"
                      >
                        <CheckCircle className="w-16 h-16 fill-current drop-shadow-lg" />
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          )}
          
          {activeTab === 'interactive' && module.scenarioSteps && module.scenarioSteps.length > 0 && (
            <InteractiveAlgorithmFlow
              steps={module.scenarioSteps}
              algorithmId={module.id}
              onComplete={handleFlowchartComplete}
              onNavigateToQuiz={() => setActiveTab('quiz')}
            />
          )}

          {activeTab === 'interactive' && (!module.scenarioSteps || module.scenarioSteps.length === 0) && (
            <div className="bg-white rounded-2xl shadow-xl border-[2.5px] border-gray-300 p-12 text-center">
              <Activity className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-700 mb-2">Interactive Learning Coming Soon</h3>
              <p className="text-gray-500">
                This module doesn't have interactive content yet. Try the flashcards or quiz!
              </p>
            </div>
          )}

          {activeTab === 'flashcards' && (
            <div className="bg-white rounded-2xl shadow-xl border-[2.5px] border-purple-300 p-6">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800">Flashcards</h2>
                <span className="text-base font-bold text-purple-600 bg-purple-50 px-4 py-2 rounded-lg">
                  {currentFlashcard + 1} / {module.flashcards.length}
                </span>
              </div>

              {/* Flashcard */}
              <div
                onClick={() => setFlashcardFlipped(!flashcardFlipped)}
                className="relative h-64 mb-6 cursor-pointer perspective-1000"
              >
                <div
                  className={`absolute inset-0 transition-transform duration-500 transform-style-3d ${
                    flashcardFlipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Front */}
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl p-8 flex items-center justify-center backface-hidden">
                    <div className="text-center">
                      <p className="text-sm text-white opacity-75 mb-2">Term</p>
                      <p className="text-xl font-bold text-white">
                        {module.flashcards[currentFlashcard].term}
                      </p>
                    </div>
                  </div>

                  {/* Back */}
                  <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-teal-600 rounded-xl p-8 flex items-center justify-center backface-hidden rotate-y-180">
                    <div className="text-center">
                      <p className="text-sm text-white opacity-75 mb-2">Definition</p>
                      <p className="text-lg font-semibold text-white">
                        {module.flashcards[currentFlashcard].description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-center text-sm text-gray-500 mb-4">
                Click card to flip
              </p>

              {/* Navigation */}
              <div className="flex items-center justify-between">
                <button
                  onClick={handlePreviousFlashcard}
                  className="px-8 py-3 bg-white border-2 border-gray-300 text-gray-700 rounded-xl font-bold hover:border-gray-400 hover:shadow-md transition-all duration-200"
                >
                  Previous
                </button>

                <button
                  onClick={handleNextFlashcard}
                  className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  Next
                </button>
              </div>
            </div>
          )}

          {activeTab === 'quiz' && (
            <QuizEngine
              questions={module.quiz}
              passingScore={module.passingScore}
              onSubmit={handleQuizSubmit}
              heartsAvailable={heartSystem.currentHearts}
              onPurchaseHearts={handlePurchaseHearts}
            />
          )}
        </div>
      </div>

      {/* Skip to Next Module Modal */}
      {showSkipModal && quizResult && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">📊</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Quiz Not Passed</h2>
              <p className="text-gray-600">
                Score: <span className="font-semibold text-red-600">{quizResult.score}%</span>
                {' / '}
                Passing: <span className="font-semibold text-green-600">{module?.passingScore}%</span>
              </p>
              <p className="text-sm text-gray-500 mt-2">
                💔 Hearts remaining: <span className="font-semibold">{quizResult.heartsRemaining}</span>
              </p>
            </div>

            <div className="space-y-3 mb-6">
              <button
                onClick={() => {
                  setShowSkipModal(false);
                  setQuizResult(null);
                }}
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                <BookOpen className="w-5 h-5" />
                Review & Try Again
              </button>

              {heartSystem && heartSystem.currentHearts >= 2 && (
                <button
                  onClick={handleSkipToNextModule}
                  className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Heart className="w-5 h-5" />
                  Skip to Next Module (2 ❤️)
                </button>
              )}

              {heartSystem && heartSystem.currentHearts < 2 && (
                <div className="space-y-3">
                  <div className="text-center p-4 bg-gray-100 rounded-lg">
                    <p className="text-sm text-gray-600">
                      Need 2 hearts to skip. You have {heartSystem.currentHearts} heart{heartSystem.currentHearts !== 1 ? 's' : ''}.
                    </p>
                  </div>
                  
                  <button
                    onClick={() => {
                      setShowSkipModal(false);
                      setShowShopModal(true);
                    }}
                    className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-5 h-5" />
                    Buy Hearts
                  </button>
                  
                  <p className="text-xs text-center text-gray-500">
                    Or wait for hearts to regenerate
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={() => {
                setShowSkipModal(false);
                setQuizResult(null);
              }}
              className="w-full px-6 py-2 text-gray-600 hover:text-gray-800 font-medium transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Shop Modal */}
      {showShopModal && gameState.user && (
        <ShopModal
          isOpen={showShopModal}
          onClose={() => setShowShopModal(false)}
          userStats={{
            gems: gameState.user.gems || 0,
            xp: gameState.user.xp || 0,
            hearts: heartSystem?.currentHearts || 0,
            pulsepoints: gameState.user.pulsepoints || 0
          }}
          userId={gameState.user.uid}
          onPurchase={async (itemId, currency, cost, reward) => {
            if (handleShopPurchase) {
              await handleShopPurchase(itemId, currency, cost, reward);
              // Reload heart data after purchase
              await loadModuleData();
            }
          }}
          onUsePulsepoint={async () => {
            if (usePulsepoint) {
              await usePulsepoint();
              await loadModuleData();
            }
          }}
        />
      )}

      {/* Quiz Success Modal */}
      {successModalData && (
        <QuizSuccessModal
          isOpen={showSuccessModal}
          score={successModalData.score}
          shouldAwardRewards={successModalData.shouldAwardRewards}
          moduleUnlocked={successModalData.moduleUnlocked}
          onClose={handleSuccessModalClose}
        />
      )}
    </div>
  );
};

export default ModulePage;
