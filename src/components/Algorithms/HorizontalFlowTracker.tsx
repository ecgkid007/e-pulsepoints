/**
 * HorizontalFlowTracker Component
 * Compact horizontal visualization of algorithm flow progress
 * Shows completed, current, and upcoming steps in a linear chain
 */

import React, { useRef, useEffect } from 'react';
import { CheckCircle2, Circle, Lock, ArrowRight } from 'lucide-react';
import type { ScenarioStep } from '../../types/algorithmTypes';

interface HorizontalFlowTrackerProps {
  steps: ScenarioStep[];
  currentStepId: number;
  visitedSteps: Set<number>;
  onStepClick?: (stepId: number) => void;
  allowReview?: boolean; // Allow clicking completed steps to review
}

const HorizontalFlowTracker: React.FC<HorizontalFlowTrackerProps> = ({
  steps,
  currentStepId,
  visitedSteps,
  onStepClick,
  allowReview = false
}) => {
  const currentStepRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to keep current step visible
  useEffect(() => {
    if (currentStepRef.current && containerRef.current) {
      const container = containerRef.current;
      const element = currentStepRef.current;
      
      const containerRect = container.getBoundingClientRect();
      const elementRect = element.getBoundingClientRect();
      
      if (elementRect.left < containerRect.left || elementRect.right > containerRect.right) {
        element.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }, [currentStepId]);

  const getStepStatus = (step: ScenarioStep): 'completed' | 'current' | 'locked' => {
    if (step.id === currentStepId) return 'current';
    if (visitedSteps.has(step.id)) return 'completed';
    return 'locked';
  };

  const handleStepClick = (step: ScenarioStep, status: string) => {
    if (!onStepClick) return;
    
    // Allow clicking completed steps if review is enabled
    if (allowReview && status === 'completed') {
      onStepClick(step.id);
    }
  };

  return (
    <div className="bg-white border-b border-gray-200 shadow-sm">
      <div className="px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-bold text-gray-700">Algorithm Progress</h4>
          <span className="text-xs text-gray-500">
            Step {currentStepId} of {steps.length}
          </span>
        </div>
        
        {/* Horizontal Step Chain */}
        <div 
          ref={containerRef}
          className="overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
        >
          <div className="flex items-center gap-2 min-w-max">
            {steps.map((step, index) => {
              const status = getStepStatus(step);
              const isClickable = allowReview && status === 'completed';
              
              return (
                <React.Fragment key={step.id}>
                  {/* Step Node */}
                  <div
                    ref={status === 'current' ? currentStepRef : null}
                    onClick={() => handleStepClick(step, status)}
                    className={`flex flex-col items-center gap-1 transition-all duration-300 ${
                      isClickable ? 'cursor-pointer' : ''
                    }`}
                  >
                    {/* Circle with icon */}
                    <div
                      className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                        status === 'completed'
                          ? 'bg-gradient-to-br from-green-500 to-green-600 shadow-lg scale-100 hover:scale-110'
                          : status === 'current'
                          ? 'bg-gradient-to-br from-blue-500 to-purple-600 shadow-xl scale-110 animate-pulse ring-4 ring-blue-200 ring-opacity-50'
                          : 'bg-gray-200 shadow-sm scale-90'
                      }`}
                    >
                      {status === 'completed' && (
                        <CheckCircle2 className="w-6 h-6 text-white" />
                      )}
                      {status === 'current' && (
                        <Circle className="w-6 h-6 text-white fill-white" />
                      )}
                      {status === 'locked' && (
                        <Lock className="w-5 h-5 text-gray-400" />
                      )}
                      
                      {/* Pulsing ring for current step */}
                      {status === 'current' && (
                        <div className="absolute inset-0 rounded-full bg-blue-500 opacity-20 animate-ping" />
                      )}
                    </div>

                    {/* Step number and title */}
                    <div className="text-center max-w-[80px]">
                      <div
                        className={`text-xs font-bold mb-0.5 ${
                          status === 'current'
                            ? 'text-blue-600'
                            : status === 'completed'
                            ? 'text-green-600'
                            : 'text-gray-400'
                        }`}
                      >
                        {index + 1}
                      </div>
                      <div
                        className={`text-[10px] leading-tight truncate ${
                          status === 'current'
                            ? 'text-gray-800 font-semibold'
                            : status === 'completed'
                            ? 'text-gray-600'
                            : 'text-gray-400'
                        }`}
                        title={step.title}
                      >
                        {step.title}
                      </div>
                    </div>
                  </div>

                  {/* Connector Arrow */}
                  {index < steps.length - 1 && (
                    <div className="flex-shrink-0 mb-6">
                      <ArrowRight
                        className={`w-5 h-5 transition-colors ${
                          visitedSteps.has(steps[index + 1].id)
                            ? 'text-green-500'
                            : steps[index + 1].id === currentStepId
                            ? 'text-blue-500 animate-pulse'
                            : 'text-gray-300'
                        }`}
                      />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-3">
          <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
            <div
              className="h-1.5 bg-gradient-to-r from-blue-500 via-purple-500 to-green-500 transition-all duration-500 rounded-full"
              style={{ width: `${(visitedSteps.size / steps.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default HorizontalFlowTracker;
