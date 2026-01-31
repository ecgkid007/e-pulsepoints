/**
 * HeartTracker Component
 * Displays current hearts, regeneration timer, and purchase option
 */

import React, { useState, useEffect } from 'react';
import { Heart, ShoppingCart, Clock } from 'lucide-react';
import type { HeartSystem } from '../../types/algorithmTypes';

interface HeartTrackerProps {
  heartSystem: HeartSystem;
  onPurchase: () => void;
  compact?: boolean;
}

const HeartTracker: React.FC<HeartTrackerProps> = ({ 
  heartSystem, 
  onPurchase,
  compact = false 
}) => {
  const [timeRemaining, setTimeRemaining] = useState<string>('');

  useEffect(() => {
    const updateTimer = () => {
      if (heartSystem.currentHearts >= heartSystem.maxHearts) {
        setTimeRemaining('');
        return;
      }

      const now = new Date();
      const nextRegen = new Date(heartSystem.nextRegenerationTime);
      const diff = nextRegen.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeRemaining('Regenerating...');
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeRemaining(`${hours}h ${minutes}m ${seconds}s`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [heartSystem]);

  const renderHearts = () => {
    const hearts = [];
    const displayCount = Math.min(heartSystem.currentHearts, heartSystem.maxHearts);
    
    for (let i = 0; i < heartSystem.maxHearts; i++) {
      hearts.push(
        <Heart
          key={i}
          className={`w-6 h-6 ${
            i < displayCount
              ? 'fill-red-500 text-red-500'
              : 'fill-gray-300 text-gray-300'
          } transition-all duration-300`}
        />
      );
    }
    
    return hearts;
  };

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex gap-1">
          {renderHearts()}
        </div>
        <span className="text-sm font-medium text-gray-700">
          {heartSystem.currentHearts}/{heartSystem.maxHearts}
        </span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border-2 border-red-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <Heart className="w-6 h-6 fill-red-500 text-red-500" />
          Quiz Hearts
        </h3>
        <span className="text-2xl font-bold text-red-600">
          {heartSystem.currentHearts}/{heartSystem.maxHearts}
        </span>
      </div>

      <div className="flex gap-2 mb-4">
        {renderHearts()}
      </div>

      {heartSystem.currentHearts > heartSystem.maxHearts && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
          <p className="text-sm text-yellow-800">
            <span className="font-semibold">Bonus hearts!</span> You have {heartSystem.currentHearts - heartSystem.maxHearts} extra hearts from purchases.
          </p>
        </div>
      )}

      {heartSystem.currentHearts < heartSystem.maxHearts && timeRemaining && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
          <div className="flex items-center gap-2 text-blue-800">
            <Clock className="w-4 h-4" />
            <span className="text-sm">
              <span className="font-semibold">Next heart in:</span> {timeRemaining}
            </span>
          </div>
        </div>
      )}

      {heartSystem.currentHearts === 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
          <p className="text-sm text-red-800 font-semibold">
            ⚠️ No hearts remaining! Wait for regeneration or purchase more.
          </p>
        </div>
      )}

      <button
        onClick={onPurchase}
        className="w-full bg-gradient-to-r from-red-500 to-pink-500 text-white font-semibold py-3 px-4 rounded-lg hover:from-red-600 hover:to-pink-600 transition-all duration-200 flex items-center justify-center gap-2 shadow-md"
      >
        <ShoppingCart className="w-5 h-5" />
        Buy 5 Hearts for ₹49
      </button>

      <div className="mt-4 text-center">
        <p className="text-xs text-gray-500">
          Hearts regenerate fully every 24 hours
        </p>
      </div>
    </div>
  );
};

export default HeartTracker;
