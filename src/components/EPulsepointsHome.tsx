import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  Diamond,
  Zap,
  Map,
  Brain,
  TrendingUp,
  Users,
  Activity,
  Gift,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Play,
  BookOpen,
  Calendar,
  ShoppingBag,
  PlayCircle,
  Pause,
  User,
  LogIn,
  UserPlus,
  Stethoscope,
  GraduationCap,
  Award,
  Target,
  Star
} from 'lucide-react';
import PremiumExamCTA from './PremiumExamCTA';
import { ICUTodayCard } from './ICUTodayCard';

interface EPulsepointsHomeProps {
  gameState: any;
  totalModules: number;
  onNavigate: (view: 'roadmap' | 'algorithms' | 'stats' | 'achievements' | 'practice' | 'community' | 'premium-exam' | 'reels' | 'events' | 'e-analyzer' | 'icu-mode') => void;
  onBack?: () => void;
  onOpenShop?: () => void;
  onShowLogin?: () => void;
}

const EPulsepointsHome: React.FC<EPulsepointsHomeProps> = ({
  gameState,
  totalModules,
  onNavigate,
  onBack,
  onOpenShop,
  onShowLogin
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isAuthenticated = gameState.isAuthenticated && gameState.user?.id;

  // Carousel slides
  const carouselSlides = [
    {
      id: 1,
      title: "🔥 Most Active Feature",
      subtitle: "ECG Simulator",
      description: "Practice real ECG cases with AI-assisted guidance.",
      icon: Play,
      gradient: "from-blue-400 to-cyan-300",
      buttonText: "Start Simulator",
      action: () => onNavigate('practice')
    },
    {
      id: 2,
      title: "✨ Algorithm Added",
      subtitle: "STEMI Recognition Protocol",
      description: "New AI-powered algorithm helps you identify STEMI patterns.",
      icon: Brain,
      gradient: "from-green-500 to-teal-500",
      buttonText: "Learn Algorithm",
      action: () => onNavigate('algorithms')
    },
    {
      id: 3,
      title: "🛍️ New Products in Shop",
      subtitle: "Power-Up Packages",
      description: "Get heart refills, XP boosters, and exclusive themes. Limited time 50% off!",
      icon: ShoppingBag,
      gradient: "from-purple-500 to-pink-500",
      buttonText: "Shop Now",
      action: () => onOpenShop ? onOpenShop() : onNavigate('stats')
    }
  ];

  // Auto-play carousel
  useEffect(() => {
    if (isPlaying && isAuthenticated) {
      intervalRef.current = setInterval(() => {
        setCurrentSlide(prev => (prev + 1) % carouselSlides.length);
      }, 4000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, isAuthenticated, carouselSlides.length]);

  const nextSlide = () => setCurrentSlide(prev => (prev + 1) % carouselSlides.length);
  const prevSlide = () => setCurrentSlide(prev => (prev - 1 + carouselSlides.length) % carouselSlides.length);

  // Guest view
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="bg-white shadow-md border-b sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 max-w-6xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-lg">
                  <Stethoscope className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-800">E-PulsePoints<sup className="text-xs">™</sup></h1>
                  <p className="text-xs text-gray-500">Professional ECG Training</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="outline" className="flex items-center space-x-2">
                  <LogIn className="h-4 w-4" />
                  <span>Sign In</span>
                </Button>
                <Button className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-700">
                  <UserPlus className="h-4 w-4" />
                  <span>Sign Up</span>
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-6 max-w-6xl pb-24">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-8 shadow-2xl mb-6">
            <div className="absolute inset-0 bg-white/10"></div>
            <div className="relative z-10 text-center">
              <div className="bg-white/20 p-4 rounded-2xl w-fit mx-auto mb-6">
                <Stethoscope className="h-12 w-12 text-white" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Master ECG Interpretation</h1>
              <p className="text-xl text-blue-100 mb-8">Join thousands of healthcare professionals advancing their cardiac care skills</p>
              
              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white/15 rounded-xl p-6 border border-white/20">
                  <GraduationCap className="h-8 w-8 text-white mx-auto mb-3" />
                  <h3 className="font-bold text-lg mb-2 text-white">Expert Training</h3>
                  <p className="text-blue-100 text-sm">AHA, ACLS & BLS certified curriculum</p>
                </div>
                <div className="bg-white/15 rounded-xl p-6 border border-white/20">
                  <Activity className="h-8 w-8 text-white mx-auto mb-3" />
                  <h3 className="font-bold text-lg mb-2 text-white">Interactive Practice</h3>
                  <p className="text-blue-100 text-sm">Real-time ECG simulations & scenarios</p>
                </div>
                <div className="bg-white/15 rounded-xl p-6 border border-white/20">
                  <Award className="h-8 w-8 text-white mx-auto mb-3" />
                  <h3 className="font-bold text-lg mb-2 text-white">Progress Tracking</h3>
                  <p className="text-blue-100 text-sm">Gamified learning with achievements</p>
                </div>
              </div>
              
              <Button className="bg-white text-blue-600 hover:bg-white/90 font-bold py-4 px-8 text-lg rounded-xl shadow-xl">
                Start Learning Today
              </Button>
            </div>
          </div>

          {/* ICU Mode - Today's Focus Card */}
          <ICUTodayCard 
            onNavigate={(tab) => onNavigate(tab as any)}
            onShowLogin={onShowLogin}
          />
        </div>
      </div>
    );
  }

  // Calculate lessons remaining
  const currentLessonProgress = gameState.user?.currentLesson || 1;
  const nextBoostLesson = Math.ceil(currentLessonProgress / 10) * 10;
  const lessonsUntilBoost = nextBoostLesson - currentLessonProgress;

  // Authenticated user - NEW DUOLINGO DESIGN
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 pb-24">
      <div className="container mx-auto px-4 md:px-6 py-4 max-w-5xl">
        
        {/* 🎨 BRIGHT GRADIENT HEADER CARD - Compact & Mobile-Responsive */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-[20px] sm:rounded-[28px] bg-gradient-to-br from-blue-400 via-indigo-500 to-purple-400 p-3.5 sm:p-5 mb-6 shadow-lg"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-white/5" />
          
          <div className="relative z-10">
            {/* Welcome Text - Short + Bold */}
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div>
                <h1 className="text-lg sm:text-2xl md:text-3xl font-black text-white drop-shadow-lg mb-0.5 sm:mb-1">
                  Welcome back, {gameState.user?.displayName?.split(' ')[0] || 'Doctor'} 👋
                </h1>
                <p className="text-white/90 text-xs sm:text-sm md:text-base font-medium drop-shadow">
                  You're <span className="font-bold">{lessonsUntilBoost} lessons</span> away from next boost!
                </p>
              </div>

              {/* Quick Stats Pills - Right Side - Compact */}
              <div className="hidden md:flex items-center gap-2">
                <motion.div 
                  key={`xp-${gameState.user?.xp}`}
                  animate={{ scale: [1, 1.05, 1] }}
                  className="bg-white/20 backdrop-blur-lg rounded-full px-3 py-1.5 flex items-center gap-1.5 border border-white/30"
                >
                  <Zap className="h-3.5 w-3.5 text-yellow-300" fill="currentColor" />
                  <span className="text-white font-bold text-xs">{gameState.user?.xp || 0}</span>
                </motion.div>
                
                <motion.div
                  key={`gems-${gameState.user?.gems}`}
                  animate={{ scale: [1, 1.05, 1] }}
                  className="bg-white/20 backdrop-blur-lg rounded-full px-3 py-1.5 flex items-center gap-1.5 border border-white/30"
                >
                  <Diamond className="h-3.5 w-3.5 text-cyan-300" fill="currentColor" />
                  <span className="text-white font-bold text-xs">{gameState.user?.gems || 0}</span>
                </motion.div>
                
                <motion.div
                  key={`hearts-${gameState.user?.hearts}`}
                  animate={{ scale: [1, 1.05, 1] }}
                  className="bg-white/20 backdrop-blur-lg rounded-full px-3 py-1.5 flex items-center gap-1.5 border border-white/30"
                >
                  <Heart className="h-3.5 w-3.5 text-red-300" fill="currentColor" />
                  <span className="text-white font-bold text-sm">{Math.max(0, Math.min(5, gameState.user?.hearts || 0))}</span>
                </motion.div>
              </div>
            </div>

            {/* Large CTA Button - Compact on Mobile */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onNavigate('roadmap')}
              className="w-full bg-gradient-to-r from-[#1fe26e] to-[#29d45a] hover:from-[#1bc961] hover:to-[#24bf52] text-white font-black text-base sm:text-lg py-2.5 sm:py-3.5 px-4 sm:px-6 rounded-[16px] sm:rounded-[20px] shadow-lg flex items-center justify-between group transition-all duration-200"
              style={{
                boxShadow: '0 4px 12px rgba(31, 226, 110, 0.25)'
              }}
            >
              <div className="flex items-center gap-2 sm:gap-3">
                <BookOpen className="h-5 w-5 sm:h-6 sm:w-6" />
                <span>Continue Lesson</span>
              </div>
              <Badge className="bg-transparent text-white border border-white/40 text-xs sm:text-sm font-bold px-2 sm:px-3 py-0.5 sm:py-1 flex items-center gap-1">
                <Diamond className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="currentColor" />
                <span>200</span>
              </Badge>
            </motion.button>
          </div>
        </motion.div>

        {/* ICU Mode - Today's Focus Card */}
        <ICUTodayCard 
          onNavigate={(tab) => onNavigate(tab as any)}
          onShowLogin={onShowLogin}
        />

        {/* 📌 MAIN GRID BUTTONS (2x2 layout) */}
        <div className="grid grid-cols-2 gap-3 mb-7">
          {/* Learning Path */}
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onNavigate('roadmap')}
            className="bg-white rounded-[18px] p-4 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 min-h-[100px] flex flex-col items-center justify-center gap-2"
          >
            <div className="bg-gradient-to-br from-cyan-300 to-blue-400 p-3 rounded-xl shadow-sm">
              <Map className="h-6 w-6 text-white" />
            </div>
            <h3 className="font-bold text-gray-900 text-xs text-center tracking-wide">Learning Path</h3>
          </motion.button>

          {/* Algorithms */}
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onNavigate('algorithms')}
            className="bg-white rounded-[18px] p-4 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 min-h-[100px] flex flex-col items-center justify-center gap-2"
          >
            <div className="bg-gradient-to-br from-purple-400 to-pink-400 p-3 rounded-xl shadow-sm">
              <Brain className="h-6 w-6 text-white" />
            </div>
            <h3 className="font-bold text-gray-900 text-xs text-center tracking-wide">Algorithms</h3>
          </motion.button>

          {/* Watch Reels */}
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onNavigate('reels')}
            className="bg-white rounded-[18px] p-4 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 min-h-[100px] flex flex-col items-center justify-center gap-2"
          >
            <div className="bg-gradient-to-br from-purple-400 via-pink-400 to-red-400 p-3 rounded-xl shadow-sm">
              <Play className="h-6 w-6 text-white" />
            </div>
            <h3 className="font-bold text-gray-900 text-xs text-center tracking-wide">Quick Learn</h3>
          </motion.button>

          {/* Community */}
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onNavigate('community')}
            className="bg-white rounded-[18px] p-4 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 min-h-[100px] flex flex-col items-center justify-center gap-2"
          >
            <div className="bg-gradient-to-br from-orange-300 to-red-400 p-3 rounded-xl shadow-sm">
              <Users className="h-6 w-6 text-white" />
            </div>
            <h3 className="font-bold text-gray-900 text-xs text-center tracking-wide">Community</h3>
          </motion.button>
        </div>

        {/* Premium Exam CTA */}
        <PremiumExamCTA 
          onNavigate={() => onNavigate('premium-exam')}
          variant="compact"
          className="mb-7"
        />

        {/* 🌟 TASK OF THE DAY SECTION */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onNavigate('practice')}
          className="relative w-full overflow-hidden rounded-[22px] bg-gradient-to-r from-[#e84a5f] via-[#f39c12] to-[#f9ca24] p-5 mb-7 shadow-lg hover:shadow-xl transition-all duration-300"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/5" />
          
          <div className="relative z-10 flex items-center justify-between">
            {/* Left: Mascot Dr. Pulse */}
            <div className="flex-shrink-0">
              <img 
                src="/images/mascots/heart-mascot-hello.png" 
                alt="Dr. Pulse" 
                className="h-14 w-auto object-contain drop-shadow-lg"
              />
            </div>

            {/* Center: Text */}
            <div className="flex-1 text-left ml-4">
              <div className="flex items-center gap-2 mb-1">
                <Star className="h-4 w-4 text-white" fill="white" />
                <h3 className="text-white font-bold text-lg drop-shadow tracking-wide">Task of the Day</h3>
              </div>
              <p className="text-white/90 font-semibold text-sm drop-shadow mb-2">
                Identify the STEMI!
              </p>
              <Badge className="bg-white/20 text-white text-xs border-0 font-medium px-2.5 py-0.5 backdrop-blur-sm">
                +100 gems
              </Badge>
            </div>

            {/* Right: Arrow */}
            <ArrowRight className="h-7 w-7 text-white/90 drop-shadow flex-shrink-0" />
          </div>
        </motion.button>

        {/* 🎁 SPECIAL OFFER SECTION */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onOpenShop ? onOpenShop() : onNavigate('stats')}
          className="w-full bg-white rounded-[20px] p-4 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 mb-7"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-purple-400 to-pink-400 p-2.5 rounded-xl shadow-sm">
                <Gift className="h-5 w-5 text-white" />
              </div>
              <div className="text-left">
                <h3 className="font-bold text-gray-900 text-base mb-0.5">Special Offer</h3>
                <p className="text-gray-500 text-xs">50% off Premium Bundle - Limited Time!</p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-gray-400" />
          </div>
        </motion.button>

        {/* 🎯 PRACTICE & COMMUNITY CARDS */}
        <div className="grid grid-cols-2 gap-4 mb-7">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onNavigate('practice')}
            className="bg-white rounded-[20px] p-4 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100"
          >
            <div className="flex flex-col items-center gap-2.5">
              <div className="bg-gradient-to-br from-blue-300 to-indigo-400 p-3 rounded-xl shadow-sm">
                <Target className="h-6 w-6 text-white" />
              </div>
              <div className="text-center">
                <h3 className="font-bold text-gray-900 text-sm mb-0.5">Practice</h3>
                <p className="text-[10px] text-gray-400">ECG Simulator</p>
              </div>
            </div>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onNavigate('community')}
            className="bg-white rounded-[20px] p-4 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100"
          >
            <div className="flex flex-col items-center gap-2.5">
              <div className="bg-gradient-to-br from-orange-300 to-red-400 p-3 rounded-xl shadow-sm">
                <Users className="h-6 w-6 text-white" />
              </div>
              <div className="text-center">
                <h3 className="font-bold text-gray-900 text-sm mb-0.5">Community</h3>
                <p className="text-[10px] text-gray-400">Join discussions</p>
              </div>
            </div>
          </motion.button>
        </div>

        {/* 🎪 CAROUSEL SECTION */}
        <div className="relative overflow-hidden rounded-[20px] bg-white shadow-md mb-6 mt-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.4 }}
              className={`bg-gradient-to-br ${carouselSlides[currentSlide].gradient} p-5`}
            >
              <div className="flex flex-col items-center justify-center mb-2.5">
                <div className="flex items-center gap-2.5 mb-1.5">
                  {React.createElement(carouselSlides[currentSlide].icon, {
                    className: "h-8 w-8 text-white"
                  })}
                  <h3 className="text-white font-bold text-base">{carouselSlides[currentSlide].title}</h3>
                </div>
                <p className="text-white/90 text-sm font-semibold text-center">{carouselSlides[currentSlide].subtitle}</p>
              </div>
              <p className="text-white/90 text-sm mb-4 text-center">{carouselSlides[currentSlide].description}</p>
              <div className="flex justify-center">
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    carouselSlides[currentSlide].action();
                  }}
                  className="bg-white/25 hover:bg-white/35 text-white border-0 backdrop-blur-sm font-bold rounded-xl"
                >
                  {carouselSlides[currentSlide].buttonText}
                </Button>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Carousel Controls */}
          <div className="absolute bottom-4 right-4 flex items-center gap-2 z-20">
            <button
              onClick={(e) => { e.stopPropagation(); prevSlide(); }}
              className="bg-white/30 hover:bg-white/50 backdrop-blur-sm p-2 rounded-full transition-all"
            >
              <ChevronLeft className="h-4 w-4 text-white" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setIsPlaying(!isPlaying); }}
              className="bg-white/30 hover:bg-white/50 backdrop-blur-sm p-2 rounded-full transition-all"
            >
              {isPlaying ? <Pause className="h-4 w-4 text-white" /> : <PlayCircle className="h-4 w-4 text-white" />}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); nextSlide(); }}
              className="bg-white/30 hover:bg-white/50 backdrop-blur-sm p-2 rounded-full transition-all"
            >
              <ChevronRight className="h-4 w-4 text-white" />
            </button>
          </div>

          {/* Dots indicator */}
          <div className="absolute bottom-4 left-4 flex gap-1.5 z-20">
            {carouselSlides.map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => { e.stopPropagation(); setCurrentSlide(idx); }}
                className={`h-1.5 rounded-full transition-all ${
                  idx === currentSlide ? 'w-6 bg-white' : 'w-1.5 bg-white/50'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Medical Compliance Section - Subtle & Non-interactive */}
        <div className="bg-gray-50 rounded-xl p-3 sm:p-4 border border-gray-200">
          <div className="text-center mb-3">
            <div className="flex items-center justify-center space-x-2 mb-1">
              <Activity className="h-3 w-3 text-gray-400" />
              <h3 className="text-xs font-medium text-gray-500">Educational Standards Reference</h3>
            </div>
            <p className="text-[10px] text-gray-400">Content aligned with healthcare guidelines</p>
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
            <div className="bg-gray-100 rounded-lg px-2 py-1 border border-gray-200">
              <div className="text-[10px] font-medium text-gray-500">AHA</div>
            </div>
            <div className="bg-gray-100 rounded-lg px-2 py-1 border border-gray-200">
              <div className="text-[10px] font-medium text-gray-500">ACLS</div>
            </div>
            <div className="bg-gray-100 rounded-lg px-2 py-1 border border-gray-200">
              <div className="text-[10px] font-medium text-gray-500">BLS</div>
            </div>
            <div className="bg-gray-100 rounded-lg px-2 py-1 border border-gray-200">
              <div className="text-[10px] font-medium text-gray-500">WHO</div>
            </div>
            <div className="bg-gray-100 rounded-lg px-2 py-1 border border-gray-200">
              <div className="text-[10px] font-medium text-gray-500">HIPAA</div>
            </div>
          </div>

          {/* Educational Disclaimer */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-2">
            <p className="text-[9px] text-yellow-700 text-center leading-relaxed">
              ⚠️ <strong>Educational Tool Only:</strong> This app is for educational purposes only and does not provide medical advice, diagnosis, or treatment. Content is aligned with published guidelines to the best of our ability. Always consult qualified healthcare professionals for medical decisions. Not intended to replace professional medical training or clinical judgment.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default EPulsepointsHome;
