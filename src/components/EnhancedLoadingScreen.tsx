/**
 * Enhanced Loading Screen
 * Beautiful animated loading screen with percentage (0-100%), heart mascot, and smooth transitions
 */

import React, { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';

interface EnhancedLoadingScreenProps {
  onLoadComplete?: () => void;
}

const EnhancedLoadingScreen: React.FC<EnhancedLoadingScreenProps> = ({ onLoadComplete }) => {
  const [progress, setProgress] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState('Initializing...');

  useEffect(() => {
    // Simulate realistic loading progress
    const stages = [
      { progress: 0, message: 'Initializing...', duration: 100 },
      { progress: 20, message: 'Loading Firebase...', duration: 300 },
      { progress: 40, message: 'Connecting to services...', duration: 400 },
      { progress: 60, message: 'Loading lessons...', duration: 400 },
      { progress: 80, message: 'Preparing your dashboard...', duration: 300 },
      { progress: 95, message: 'Almost ready...', duration: 200 },
      { progress: 100, message: 'Welcome!', duration: 100 }
    ];

    let currentStage = 0;
    let animationFrame: number;

    const animate = () => {
      if (currentStage < stages.length) {
        const stage = stages[currentStage];
        
        // Smooth progress increment
        setProgress((prev) => {
          if (prev < stage.progress) {
            return Math.min(prev + 1, stage.progress);
          }
          return prev;
        });

        if (progress >= stage.progress) {
          setLoadingMessage(stage.message);
          currentStage++;
        }

        animationFrame = requestAnimationFrame(animate);
      } else if (progress === 100) {
        // Loading complete
        setTimeout(() => {
          onLoadComplete?.();
        }, 500);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [progress, onLoadComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
      <div className="text-center max-w-md px-6">
        {/* Animated Heart Mascot */}
        <div className="relative mb-8">
          <div className="animate-bounce">
            <div className="w-32 h-32 mx-auto relative">
              {/* Pulsing background */}
              <div className="absolute inset-0 bg-gradient-to-br from-pink-200 to-red-200 rounded-full animate-pulse opacity-30"></div>
              
              {/* Heart icon with beating animation */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="animate-[ping_2s_ease-in-out_infinite]">
                  <Heart 
                    className="w-20 h-20 text-red-500 fill-red-500 drop-shadow-lg" 
                    style={{
                      filter: 'drop-shadow(0 4px 8px rgba(239, 68, 68, 0.3))',
                      animation: 'heartbeat 1.5s ease-in-out infinite'
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
          
          {/* Orbiting particles */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40">
            <div className="absolute top-0 left-1/2 w-2 h-2 bg-blue-400 rounded-full animate-[orbit_3s_linear_infinite]"></div>
            <div className="absolute top-0 left-1/2 w-2 h-2 bg-purple-400 rounded-full animate-[orbit_3s_linear_infinite_1s]"></div>
            <div className="absolute top-0 left-1/2 w-2 h-2 bg-pink-400 rounded-full animate-[orbit_3s_linear_infinite_2s]"></div>
          </div>
        </div>

        {/* App Title with gradient */}
        <h1 className="text-4xl font-black mb-3 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent animate-[shimmer_3s_ease-in-out_infinite]">
          E-Pulsepoints
        </h1>
        
        {/* Subtitle */}
        <p className="text-gray-600 text-sm mb-8 font-medium">
          Master ECG & Emergency Medicine
        </p>

        {/* Progress Bar */}
        <div className="relative mb-4">
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden shadow-inner">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full transition-all duration-300 ease-out shadow-lg"
              style={{ 
                width: `${progress}%`,
                boxShadow: '0 0 20px rgba(139, 92, 246, 0.5)'
              }}
            >
              {/* Animated shimmer effect */}
              <div 
                className="h-full w-full"
                style={{
                  background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
                  animation: 'shimmer 2s infinite'
                }}
              ></div>
            </div>
          </div>
        </div>

        {/* Percentage */}
        <div className="text-3xl font-bold text-gray-800 mb-2 tabular-nums">
          {progress}%
        </div>

        {/* Loading Message */}
        <p className="text-sm text-gray-600 animate-pulse font-medium">
          {loadingMessage}
        </p>

        {/* Fun facts that rotate */}
        {progress < 100 && (
          <div className="mt-6 text-xs text-gray-500 italic animate-fade-in">
            💡 Did you know? Your heart beats about 100,000 times per day!
          </div>
        )}
      </div>

      {/* Custom animations */}
      <style>{`
        @keyframes heartbeat {
          0%, 100% { transform: scale(1); }
          25% { transform: scale(1.1); }
          50% { transform: scale(1); }
        }
        
        @keyframes orbit {
          0% { transform: rotate(0deg) translateX(80px); }
          100% { transform: rotate(360deg) translateX(80px); }
        }
        
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default EnhancedLoadingScreen;
