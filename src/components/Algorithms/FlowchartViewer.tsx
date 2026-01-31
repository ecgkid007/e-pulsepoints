/**
 * FlowchartViewer Component
 * Interactive tree diagram flowchart navigation for algorithm learning
 * Features: Animations, connecting lines, zoom, mini-map, search
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  ArrowDown, CheckCircle2, ZoomIn, ZoomOut, Maximize2, 
  Search, X, ChevronDown, ChevronRight, Activity 
} from 'lucide-react';
import type { FlowchartStep } from '../../types/algorithmTypes';
import { useEnhancedSounds } from '../../hooks/useEnhancedSounds';

interface FlowchartViewerProps {
  steps: FlowchartStep[];
  onComplete?: () => void;
}

const FlowchartViewer: React.FC<FlowchartViewerProps> = ({ steps, onComplete }) => {
  const {
    playClickSound,
    playPageTurnSound,
    playStethoscopeSound,
    playAlertSound,
    playSuccessChime,
    playWarningBeep,
    playPopSound
  } = useEnhancedSounds();
  const [currentStepId, setCurrentStepId] = useState<string | number>(steps[0]?.id || '');
  const [visitedSteps, setVisitedSteps] = useState<Set<string | number>>(new Set([steps[0]?.id]));
  const [expandedSteps, setExpandedSteps] = useState<Set<string | number>>(new Set([steps[0]?.id]));
  const [zoom, setZoom] = useState(100);
  const [searchQuery, setSearchQuery] = useState('');
  const [showMiniMap, setShowMiniMap] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentStep = steps.find(s => s.id === currentStepId);

  useEffect(() => {
    // Auto-scroll to current step
    if (currentStep) {
      const element = document.getElementById(`step-${currentStep.id}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [currentStepId]);

  const handleStepNavigation = (nextStepId: string | number) => {
    const nextStep = steps.find(s => s.id === nextStepId);
    const stepType = nextStep ? getStepType(nextStep) : undefined;
    
    // Play sound based on step type
    if (stepType === 'critical') {
      playAlertSound();
    } else if (stepType === 'assessment') {
      playStethoscopeSound();
    } else if (stepType === 'decision') {
      playWarningBeep();
    } else {
      playPageTurnSound();
    }
    
    setCurrentStepId(nextStepId);
    setVisitedSteps(prev => new Set([...prev, nextStepId]));

    // Auto-expand next step
    setExpandedSteps(prev => new Set([...prev, nextStepId]));

    // Check if all steps visited
    if (visitedSteps.size >= steps.length - 1 && onComplete) {
      playSuccessChime();
      onComplete();
    }
  };

  const toggleExpand = (stepId: string | number) => {
    playPopSound();
    setExpandedSteps(prev => {
      const newSet = new Set(prev);
      if (newSet.has(stepId)) {
        newSet.delete(stepId);
      } else {
        newSet.add(stepId);
      }
      return newSet;
    });
  };

  const handleZoomIn = () => {
    playClickSound();
    setZoom(prev => Math.min(prev + 10, 150));
  };
  const handleZoomOut = () => {
    playClickSound();
    setZoom(prev => Math.max(prev - 10, 50));
  };
  const handleResetZoom = () => {
    playClickSound();
    setZoom(100);
  };

  const expandAll = () => {
    playPopSound();
    setExpandedSteps(new Set(steps.map(s => s.id)));
  };
  const collapseAll = () => {
    playPopSound();
    setExpandedSteps(new Set([steps[0]?.id]));
  };

  const getStepType = (step: FlowchartStep): FlowchartStep['type'] => {
    // Infer type from title/description if not specified
    if (step.type) return step.type;
    
    const title = step.title?.toLowerCase() || '';
    const description = step.description?.toLowerCase() || '';
    
    if (title.includes('check') || title.includes('assess')) return 'assessment';
    if (title.includes('shock') || title.includes('critical') || title.includes('emergency')) return 'critical';
    if (title.includes('drug') || title.includes('medication') || title.includes('mg') || title.includes('epinephrine')) return 'medication';
    if (step.nextSteps && step.nextSteps.length > 1) return 'decision';
    if (title.includes('cpr') || title.includes('compressions') || title.includes('ventilation')) return 'action';
    
    return 'action';
  };

  const getStepColor = (type: FlowchartStep['type']) => {
    const colors: Record<FlowchartStep['type'], string> = {
      assessment: 'from-blue-500 to-blue-600',
      action: 'from-green-500 to-green-600',
      decision: 'from-yellow-500 to-yellow-600',
      critical: 'from-red-500 to-red-600',
      medication: 'from-purple-500 to-purple-600',
      procedure: 'from-orange-500 to-orange-600'
    };
    return colors[type] || 'from-gray-500 to-gray-600';
  };

  const getBorderColor = (type: FlowchartStep['type']) => {
    const colors: Record<FlowchartStep['type'], string> = {
      assessment: 'border-blue-500',
      action: 'border-green-500',
      decision: 'border-yellow-500',
      critical: 'border-red-500',
      medication: 'border-purple-500',
      procedure: 'border-orange-500'
    };
    return colors[type] || 'border-gray-500';
  };

  const renderTreeNode = (step: FlowchartStep, depth: number = 0, isLastChild: boolean = false) => {
    const type = getStepType(step);
    const isVisited = visitedSteps.has(step.id);
    const isCurrent = currentStepId === step.id;
    const isExpanded = expandedSteps.has(step.id);
    const nextSteps = (step.nextSteps || []).map(id => steps.find(s => s.id === id)).filter(Boolean) as FlowchartStep[];
    const hasChildren = nextSteps.length > 0;

    // Check if step matches search
    const matchesSearch = searchQuery === '' || 
      step.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      step.description?.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch && searchQuery !== '') return null;

    return (
      <div key={step.id} className="relative" id={`step-${step.id}`}>
        {/* Connecting Line to Parent */}
        {depth > 0 && (
          <div className="absolute left-0 top-0 w-8 h-6 border-l-2 border-b-2 border-gray-300 rounded-bl-lg -ml-8" />
        )}

        {/* Step Card */}
        <div
          className={`cursor-pointer transition-all duration-300 transform hover:scale-102 ${
            depth > 0 ? 'ml-8' : ''
          } ${isCurrent ? 'animate-pulse-subtle' : ''}`}
        >
          <div
            onClick={() => handleStepNavigation(step.id)}
            className={`relative rounded-xl border-2 p-4 mb-3 shadow-md transition-all duration-300 ${
              isCurrent
                ? `${getBorderColor(type)} bg-gradient-to-br from-white to-blue-50 shadow-xl scale-105 ring-4 ring-blue-200 ring-opacity-50`
                : isVisited
                ? 'border-green-400 bg-gradient-to-br from-green-50 to-white hover:shadow-lg'
                : 'border-gray-300 bg-white hover:border-blue-400 hover:shadow-lg hover:-translate-y-1'
            }`}
          >
            {/* Visited Checkmark */}
            {isVisited && !isCurrent && (
              <div className="absolute -top-2 -right-2 bg-green-500 rounded-full p-1 shadow-lg animate-bounce-in">
                <CheckCircle2 className="w-5 h-5 text-white" />
              </div>
            )}

            {/* Pulse Indicator for Current Step */}
            {isCurrent && (
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl opacity-20 blur-sm animate-pulse" />
            )}

            <div className="relative flex items-start gap-3">
              {/* Step Number Badge with Gradient */}
              <div className={`flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br ${getStepColor(type)} text-white flex items-center justify-center text-sm font-bold shadow-lg transform transition-transform hover:scale-110`}>
                {steps.indexOf(step) + 1}
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-xs font-bold uppercase px-2 py-1 rounded-md shadow-sm ${
                    type === 'critical' ? 'bg-red-100 text-red-700 border border-red-300' :
                    type === 'decision' ? 'bg-yellow-100 text-yellow-700 border border-yellow-300' :
                    type === 'medication' ? 'bg-purple-100 text-purple-700 border border-purple-300' :
                    type === 'assessment' ? 'bg-blue-100 text-blue-700 border border-blue-300' :
                    'bg-green-100 text-green-700 border border-green-300'
                  }`}>
                    {type}
                  </span>
                  
                  {hasChildren && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleExpand(step.id);
                      }}
                      className="ml-auto p-1 hover:bg-gray-100 rounded transition-colors"
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-gray-500" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-gray-500" />
                      )}
                    </button>
                  )}
                </div>
                
                <h4 className="font-bold text-gray-800 mb-1 text-base">
                  {step.title}
                </h4>
                
                <p className="text-sm text-gray-600 leading-relaxed">
                  {step.description}
                </p>

                {/* Next Steps Preview */}
                {hasChildren && !isExpanded && (
                  <div className="mt-2 text-xs text-gray-500">
                    → {nextSteps.length} next step{nextSteps.length > 1 ? 's' : ''}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Arrow to next steps */}
          {hasChildren && isExpanded && (
            <div className="flex items-center justify-center mb-2 animate-bounce-slow">
              <div className={`rounded-full p-1 ${nextSteps.length > 1 ? 'bg-yellow-100' : 'bg-gray-100'}`}>
                <ArrowDown className={`w-5 h-5 ${nextSteps.length > 1 ? 'text-yellow-600' : 'text-gray-400'}`} />
              </div>
            </div>
          )}
        </div>

        {/* Render child steps */}
        {hasChildren && isExpanded && (
          <div className={`relative ${nextSteps.length > 1 ? 'grid grid-cols-1 md:grid-cols-2 gap-6 pl-4' : 'pl-4'}`}>
            {/* Branch indicator for multiple paths */}
            {nextSteps.length > 1 && (
              <div className="absolute left-0 top-0 bottom-0 w-px bg-gradient-to-b from-yellow-300 via-yellow-400 to-transparent" />
            )}
            
            {nextSteps.map((nextStep, idx) => 
              renderTreeNode(nextStep, depth + 1, idx === nextSteps.length - 1)
            )}
          </div>
        )}
      </div>
    );
  };

  if (!currentStep || steps.length === 0) {
    return (
      <div className="text-center py-12 bg-gradient-to-br from-gray-50 to-white rounded-lg">
        <Activity className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500 text-lg font-semibold">No flowchart steps available</p>
        <p className="text-gray-400 text-sm mt-2">This algorithm module doesn't have flowchart data yet.</p>
      </div>
    );
  }

  const progress = (visitedSteps.size / steps.length) * 100;
  const firstStep = steps[0];

  return (
    <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl shadow-2xl overflow-hidden">
      {/* Sticky Header with Controls */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
        <div className="p-4">
          {/* Title and Stats */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Activity className="w-6 h-6 text-blue-600" />
                Algorithm Flowchart
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                {visitedSteps.size}/{steps.length} steps completed • {Math.round(progress)}%
              </p>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleZoomOut}
                className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="w-5 h-5 text-gray-600" />
              </button>
              <span className="text-sm font-semibold text-gray-600 w-12 text-center">
                {zoom}%
              </span>
              <button
                onClick={handleZoomIn}
                className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="w-5 h-5 text-gray-600" />
              </button>
              <button
                onClick={handleResetZoom}
                className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors ml-2"
                title="Reset Zoom"
              >
                <Maximize2 className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden mb-4">
            <div
              className="h-2 bg-gradient-to-r from-blue-500 via-purple-500 to-green-500 transition-all duration-500 rounded-full relative"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-white opacity-30 animate-shimmer" />
            </div>
          </div>

          {/* Search and Controls Row */}
          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search steps..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Expand/Collapse Controls */}
            <button
              onClick={expandAll}
              className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-semibold whitespace-nowrap"
            >
              Expand All
            </button>
            <button
              onClick={collapseAll}
              className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm font-semibold whitespace-nowrap"
            >
              Collapse
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="px-4 pb-3">
          <div className="flex flex-wrap gap-2">
            <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-md font-semibold border border-blue-200">
              Assessment
            </span>
            <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-md font-semibold border border-green-200">
              Action
            </span>
            <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded-md font-semibold border border-yellow-200">
              Decision
            </span>
            <span className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded-md font-semibold border border-red-200">
              Critical
            </span>
            <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-md font-semibold border border-purple-200">
              Medication
            </span>
          </div>
        </div>
      </div>

      {/* Tree Diagram View with Zoom */}
      <div 
        ref={containerRef}
        className="p-6 overflow-auto"
        style={{ 
          maxHeight: '70vh',
          transform: `scale(${zoom / 100})`,
          transformOrigin: 'top left',
          transition: 'transform 0.3s ease'
        }}
      >
        {renderTreeNode(firstStep, 0, false)}
      </div>

      {/* Completion Message */}
      {visitedSteps.size === steps.length && (
        <div className="m-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-400 rounded-xl shadow-lg animate-slide-up">
          <div className="flex items-center gap-3">
            <div className="bg-green-500 rounded-full p-2">
              <CheckCircle2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-bold text-green-800 text-lg">Flowchart Completed! 🎉</p>
              <p className="text-sm text-green-600">You've reviewed all {steps.length} steps in this algorithm.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FlowchartViewer;
