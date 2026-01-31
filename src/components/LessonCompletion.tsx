import React, { useState, useEffect } from 'react';
import { Trophy, Star, Heart, Zap, Gift, X, Share2, Flame, Award } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import StarRating from '@/components/StarRating';
import { useNavigate } from 'react-router-dom';

interface LessonCompletionProps {
  lessonTitle: string;
  totalXP: number;
  totalGems: number;
  score: number;
  timeSpent: number; // in seconds
  tasksCompleted: number;
  totalTasks: number;
  onContinue: () => void;
  showAnimation?: boolean;
  streak?: number;
  onShare?: () => void;
}

export const LessonCompletion: React.FC<LessonCompletionProps> = ({
  lessonTitle,
  totalXP,
  totalGems,
  score,
  timeSpent,
  tasksCompleted,
  totalTasks,
  onContinue,
  showAnimation = true,
  streak = 0,
  onShare
}) => {
  const navigate = useNavigate();
  const [showConfetti, setShowConfetti] = useState(false);
  const [showElements, setShowElements] = useState(false);
  const [starRating, setStarRating] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(10);

  // Calculate lesson rating based on performance
  const lessonRating = score >= 95 ? 4.8 : score >= 90 ? 4.6 : score >= 80 ? 4.3 : score >= 70 ? 4.0 : 3.5;
  const isPerfect = score >= 95;
  const isNearPerfect = score >= 90;

  useEffect(() => {
    if (showAnimation) {
      // Start confetti animation
      setShowConfetti(true);
      
      // Show elements with delay
      setTimeout(() => setShowElements(true), 500);
      
      // Remove confetti after animation
      setTimeout(() => setShowConfetti(false), 3000);
    } else {
      setShowElements(true);
    }

    // Auto-close timer
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onContinue();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [showAnimation, onContinue]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getPerformanceMessage = () => {
    if (score >= 90) return "OUTSTANDING! 🌟";
    if (score >= 80) return "EXCELLENT! 🎉";
    if (score >= 70) return "GREAT JOB! 👏";
    return "WELL DONE! 💪";
  };

  const getScoreColor = () => {
    if (score >= 90) return "text-yellow-600";
    if (score >= 80) return "text-green-600";
    if (score >= 70) return "text-blue-600";
    return "text-purple-600";
  };

  const handleShareToCommunity = () => {
    const shareText = `🎉 Just completed "${lessonTitle}"!\n\n` +
      `📊 Score: ${score}%\n` +
      `⚡ XP Earned: +${totalXP}\n` +
      `💎 Gems: +${totalGems}\n` +
      (isPerfect ? `🌟 Perfect Score!\n` : '') +
      `🔥 Current Streak: ${streak} days\n\n` +
      `#ECGMaster #MedicalEducation #LearningJourney`;
    
    // Navigate to community with pre-filled post
    if (onShare) {
      onShare();
    } else {
      navigate('/community', { state: { prefilledPost: shareText } });
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      {/* Confetti Animation */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-confetti-fall text-2xl"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-10px`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${3 + Math.random() * 2}s`
              }}
            >
              {['🎉', '⭐', '🎊', '✨', '🌟', '💫', '🏆'][Math.floor(Math.random() * 7)]}
            </div>
          ))}
        </div>
      )}

      <Card className={`relative w-full max-w-2xl mx-auto max-h-[80vh] overflow-y-auto rounded-2xl transform transition-all duration-500 ${
        showElements ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
      }`}>
        {/* Close Button */}
        <button
          onClick={onContinue}
          className="absolute top-2 right-2 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 hover:bg-gray-300 transition-colors shadow-lg"
          aria-label="Close"
        >
          <X className="w-4 h-4 text-gray-700" />
        </button>

        {/* Auto-close timer indicator */}
        <div className="absolute top-2 left-2 z-10 bg-gray-800/80 text-white text-xs px-2 py-1 rounded-full">
          Auto-close in {timeRemaining}s
        </div>

        <CardContent className="p-3 md:p-5 text-center space-y-2 md:space-y-3">
          
          {/* Main Trophy and Title */}
          <div className="space-y-2">
            <div className={`transform transition-all duration-1000 ${
              showElements ? 'scale-100 rotate-0' : 'scale-0 rotate-180'
            }`}>
              <Trophy className="w-12 h-12 md:w-16 md:h-16 text-yellow-500 mx-auto animate-zoom-celebration" />
            </div>
            
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 animate-celebration-bounce">
              LESSON COMPLETED! 🏆
            </h1>
            
            <p className="text-sm md:text-base text-gray-600">
              {lessonTitle}
            </p>
          </div>

          {/* Performance Message */}
          <div className={`transform transition-all duration-1000 delay-300 ${
            showElements ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`}>
            <h2 className={`text-xl md:text-2xl font-bold ${getScoreColor()} animate-glow-pulse`}>
              {getPerformanceMessage()}
            </h2>
          </div>

          {/* Stats Grid */}
          <div className={`grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 transform transition-all duration-1000 delay-500 ${
            showElements ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`}>
            
            {/* Score */}
            <div className="bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-lg p-2 md:p-3 transform hover:scale-105 transition-all duration-300 animate-zoom-celebration">
              <Star className="w-5 h-5 md:w-6 md:h-6 text-yellow-600 mx-auto mb-1 animate-glow-pulse" />
              <div className="text-lg md:text-xl font-bold text-yellow-800">{score}%</div>
              <div className="text-xs text-yellow-700">Score</div>
            </div>

            {/* XP Earned */}
            <div className="bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg p-2 md:p-3 transform hover:scale-105 transition-all duration-300 animate-zoom-celebration delay-100">
              <Zap className="w-5 h-5 md:w-6 md:h-6 text-blue-600 mx-auto mb-1 animate-glow-pulse" />
              <div className="text-lg md:text-xl font-bold text-blue-800">+{totalXP}</div>
              <div className="text-xs text-blue-700">XP</div>
            </div>

            {/* Gems Earned */}
            <div className="bg-gradient-to-br from-purple-100 to-purple-200 rounded-lg p-2 md:p-3 transform hover:scale-105 transition-all duration-300 animate-zoom-celebration delay-200">
              <Gift className="w-5 h-5 md:w-6 md:h-6 text-purple-600 mx-auto mb-1 animate-glow-pulse" />
              <div className="text-lg md:text-xl font-bold text-purple-800">+{totalGems}</div>
              <div className="text-xs text-purple-700">Gems</div>
            </div>

            {/* Time */}
            <div className="bg-gradient-to-br from-green-100 to-green-200 rounded-lg p-2 md:p-3 transform hover:scale-105 transition-all duration-300 animate-zoom-celebration delay-300">
              <Heart className="w-5 h-5 md:w-6 md:h-6 text-green-600 mx-auto mb-1 animate-glow-pulse" />
              <div className="text-lg md:text-xl font-bold text-green-800">{formatTime(timeSpent)}</div>
              <div className="text-xs text-green-700">Time</div>
            </div>
          </div>

          {/* Tasks Completed */}
          <div className={`transform transition-all duration-1000 delay-700 ${
            showElements ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`}>
            <div className="bg-gray-100 rounded-lg p-3">
              <div className="text-sm md:text-base font-semibold text-gray-800 mb-2">
                Tasks: {tasksCompleted}/{totalTasks}
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-gray-300 rounded-full h-2 mb-2">
                <div 
                  className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full transition-all duration-1000 animate-shimmer relative overflow-hidden"
                  style={{ width: `${(tasksCompleted / totalTasks) * 100}%` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 animate-shimmer"></div>
                </div>
              </div>
              
              <div className="text-xs md:text-sm text-gray-600">
                Keep up the great work! 💪
              </div>
            </div>
          </div>

          {/* Star Rating */}
          <div className={`transform transition-all duration-1000 delay-800 ${
            showElements ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`}>
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-3 md:p-4 border-2 border-yellow-300">
              <h3 className="text-sm md:text-base font-bold text-gray-800 mb-2 text-center">Rate This Lesson</h3>
              <div className="flex justify-center mb-2">
                <StarRating 
                  rating={starRating} 
                  setRating={setStarRating}
                  size="lg" 
                />
              </div>
              {starRating > 0 && (
                <p className="text-center text-green-600 text-xs md:text-sm font-medium animate-fade-in">
                  Thank you for your {starRating}-star rating! 🌟
                </p>
              )}
            </div>
          </div>

          {/* Share to Community Section */}
          <div className={`transform transition-all duration-1000 delay-900 ${
            showElements ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`}>
            <div className="bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 rounded-2xl p-4 border-2 border-indigo-300 shadow-lg">
              <h3 className="text-sm md:text-base font-bold text-gray-800 mb-3 flex items-center justify-center gap-2">
                <Share2 className="w-5 h-5 text-indigo-600" />
                Share Your Achievement
              </h3>
              
              {/* Stats Cards */}
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="bg-white/80 rounded-lg p-2 text-center">
                  <Zap className="w-4 h-4 text-yellow-500 mx-auto mb-1" />
                  <div className="text-sm font-bold text-gray-800">+{totalXP} XP</div>
                </div>
                <div className="bg-white/80 rounded-lg p-2 text-center">
                  <Star className="w-4 h-4 text-yellow-500 mx-auto mb-1" />
                  <div className="text-sm font-bold text-gray-800">★ {lessonRating.toFixed(1)}</div>
                </div>
                <div className="bg-white/80 rounded-lg p-2 text-center">
                  <Flame className="w-4 h-4 text-orange-500 mx-auto mb-1" />
                  <div className="text-sm font-bold text-gray-800">{streak} day streak</div>
                </div>
                <div className="bg-white/80 rounded-lg p-2 text-center">
                  <Award className="w-4 h-4 text-purple-500 mx-auto mb-1" />
                  <div className="text-xs font-bold text-gray-800">
                    {isPerfect ? 'Perfect!' : isNearPerfect ? 'Near Perfect' : 'Great!'}
                  </div>
                </div>
              </div>

              {/* Share Button */}
              <Button
                onClick={handleShareToCommunity}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                Share Achievement → Community
              </Button>
            </div>
          </div>

          {/* Continue Button */}
          <div className={`transform transition-all duration-1000 delay-1000 ${
            showElements ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`}>
            <Button 
              onClick={onContinue}
              className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-3 px-6 rounded-full text-base md:text-lg transform transition-all duration-200 hover:scale-105 active:scale-95 animate-glow-pulse"
            >
              Continue Learning! 🚀
            </Button>
          </div>

        </CardContent>
      </Card>
    </div>
  );
};

export default LessonCompletion;
