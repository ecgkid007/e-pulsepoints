/**
 * AlgorithmCard Component
 * Displays an individual algorithm module card with unlock status and progress
 */

import React from 'react';
import { Lock, CheckCircle, Play, Trophy, Heart } from 'lucide-react';
import type { AlgorithmModule, HeartSystem } from '../../types/algorithmTypes';
import { useEnhancedSounds } from '../../hooks/useEnhancedSounds';

interface AlgorithmCardProps {
  module: AlgorithmModule;
  onClick: () => void;
  heartSystem?: HeartSystem | null;
}

const AlgorithmCard: React.FC<AlgorithmCardProps> = ({ module, onClick, heartSystem }) => {
  const { playClickSound, playPopSound, playHeartbeat, playWarningBeep } = useEnhancedSounds();
  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      BLS: 'from-blue-500 to-blue-600',
      ACLS: 'from-red-500 to-red-600',
      Airway: 'from-purple-500 to-purple-600',
      Pulmonary: 'from-green-500 to-green-600',
      Procedures: 'from-orange-500 to-orange-600',
      Toxicology: 'from-pink-500 to-pink-600'
    };
    return colors[category] || 'from-gray-500 to-gray-600';
  };

  const getCategoryBadgeColor = (category: string) => {
    const colors: Record<string, string> = {
      BLS: 'bg-blue-100 text-blue-700',
      ACLS: 'bg-red-100 text-red-700',
      Airway: 'bg-purple-100 text-purple-700',
      Pulmonary: 'bg-green-100 text-green-700',
      Procedures: 'bg-orange-100 text-orange-700',
      Toxicology: 'bg-pink-100 text-pink-700'
    };
    return colors[category] || 'bg-gray-100 text-gray-700';
  };

  const getCategoryIcon = (category: string, title: string) => {
    // Use module icon if provided, otherwise use category-based defaults
    if (module.icon) return module.icon;
    
    // Category-based icons
    const categoryIcons: Record<string, string> = {
      BLS: '💓',
      ACLS: '⚡',
      Airway: '🫁',
      Pulmonary: '💨',
      Procedures: '🔬',
      Toxicology: '☠️'
    };
    
    // Specific title-based icons for better context
    if (title.toLowerCase().includes('cpr')) return '💓';
    if (title.toLowerCase().includes('choking')) return '🫸';
    if (title.toLowerCase().includes('shock')) return '⚡';
    if (title.toLowerCase().includes('cardiac')) return '❤️';
    if (title.toLowerCase().includes('stroke')) return '🧠';
    if (title.toLowerCase().includes('seizure')) return '⚠️';
    if (title.toLowerCase().includes('allergic') || title.toLowerCase().includes('anaphylaxis')) return '💉';
    if (title.toLowerCase().includes('breathing') || title.toLowerCase().includes('respiratory')) return '🫁';
    if (title.toLowerCase().includes('trauma')) return '🩹';
    if (title.toLowerCase().includes('poison')) return '☠️';
    if (title.toLowerCase().includes('burn')) return '🔥';
    if (title.toLowerCase().includes('drowning')) return '🌊';
    if (title.toLowerCase().includes('bleeding')) return '🩸';
    if (title.toLowerCase().includes('hypothermia')) return '🥶';
    if (title.toLowerCase().includes('hyperthermia') || title.toLowerCase().includes('heat')) return '🥵';
    
    return categoryIcons[category] || '🏥';
  };

  const canAccess = module.unlocked || (heartSystem && heartSystem.currentHearts > 0);

  const handleCardClick = () => {
    if (!canAccess) {
      playWarningBeep();
      return;
    }
    if (module.unlocked) {
      playClickSound();
    } else {
      playHeartbeat();
    }
    onClick();
  };

  return (
    <div
      onClick={handleCardClick}
      className={`relative bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 w-full h-full flex flex-col ${
        canAccess
          ? 'cursor-pointer hover:shadow-xl hover:scale-105'
          : 'opacity-60 cursor-not-allowed'
      }`}
    >
      {/* Header with gradient */}
      <div className={`bg-gradient-to-r ${getCategoryColor(module.category)} p-3 text-white`}>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-2 flex-1">
            <div className="text-2xl flex-shrink-0 mt-0.5">
              {getCategoryIcon(module.category, module.title)}
            </div>
            <div className="flex-1 min-w-0">
              <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold mb-1.5 ${
                module.unlocked ? 'bg-white bg-opacity-30' : 'bg-black bg-opacity-20'
              }`}>
                {module.category}
              </span>
              <h3 className="text-base font-bold leading-tight">
                {module.title}
              </h3>
            </div>
          </div>
          
          {!module.unlocked && (
            <Lock className="w-5 h-5 flex-shrink-0 ml-2" />
          )}
          
          {module.completed && (
            <CheckCircle className="w-5 h-5 flex-shrink-0 ml-2 fill-white" />
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-3">
        <p className="text-xs text-gray-600 line-clamp-2 mb-3">
          {module.description}
        </p>

        {/* Progress indicator */}
        {module.unlocked && (
          <div className="mb-3">
            {module.score !== null ? (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-gray-600">Best Score</span>
                  <span className={`text-xs font-bold ${
                    module.score >= module.passingScore ? 'text-green-600' : 'text-orange-600'
                  }`}>
                    {module.score}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${
                      module.score >= module.passingScore
                        ? 'bg-gradient-to-r from-green-400 to-green-600'
                        : 'bg-gradient-to-r from-orange-400 to-orange-600'
                    }`}
                    style={{ width: `${module.score}%` }}
                  />
                </div>
                {module.score >= module.passingScore && (
                  <div className="flex items-center gap-1 mt-2 text-green-600">
                    <Trophy className="w-4 h-4" />
                    <span className="text-xs font-semibold">Passed!</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-2">
                <span className="text-xs text-gray-500">Not attempted yet</span>
              </div>
            )}
          </div>
        )}

        {/* Action button */}
        {module.unlocked ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              playPopSound();
              onClick();
            }}
            className={`w-full py-2 px-4 rounded-lg font-semibold text-white transition-all duration-200 flex items-center justify-center gap-2 ${
              module.completed
                ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700'
                : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700'
            }`}
          >
            <Play className="w-4 h-4" />
            {module.completed ? 'Review' : 'Start'}
          </button>
        ) : (
          // Locked module - show different options based on heart availability
          heartSystem && heartSystem.currentHearts > 0 ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                playHeartbeat();
                onClick();
              }}
              className="w-full py-2 px-4 rounded-lg bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-semibold text-center flex items-center justify-center gap-2 transition-all duration-200"
            >
              <Heart className="w-4 h-4" />
              Use Heart to Access
            </button>
          ) : (
            <div className="w-full py-2 px-4 rounded-lg bg-gray-200 text-gray-500 font-semibold text-center flex items-center justify-center gap-2">
              <Lock className="w-4 h-4" />
              Complete Previous Module
            </div>
          )
        )}
      </div>

      {/* Locked overlay */}
      {!module.unlocked && (
        <div className="absolute inset-0 bg-black bg-opacity-10 pointer-events-none" />
      )}
    </div>
  );
};

export default AlgorithmCard;
