import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExamQuestion } from '@/types/examTypes';
import { CheckCircle, Clock, ZoomIn, ZoomOut, X } from 'lucide-react';
import { getECGImagePath } from '@/utils/imagePathUtils';

interface QuestionCardProps {
  question: ExamQuestion;
  questionNumber: number;
  onAnswerSelect: (optionIndex: number) => void;
  timeLeft: number;
}

// Helper function to get proper ECG image path
const getExamImagePath = (imagePath: string): string => {
  if (!imagePath) return '/placeholder.svg';
  
  // If already starts with /ecg/, use getECGImagePath utility
  if (imagePath.startsWith('/ecg/')) {
    return getECGImagePath(imagePath);
  }
  
  // Convert old paths to new format
  if (imagePath.startsWith('/best-ecg-images/') || imagePath.startsWith('/best_ecg_images/')) {
    const filename = imagePath.split('/').pop();
    return getECGImagePath(`/ecg/best_ecg_images/${filename}`);
  }
  
  // If it's just a filename, add the full path
  if (!imagePath.startsWith('/')) {
    return getECGImagePath(`/ecg/best_ecg_images/${imagePath}`);
  }
  
  return getECGImagePath(imagePath);
};

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  questionNumber,
  onAnswerSelect,
  timeLeft
}) => {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isImageZoomed, setIsImageZoomed] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const imageRef = useRef<HTMLDivElement>(null);
  const touchStartDistance = useRef<number>(0);
  
  // Get the proper image path using the same utility as ECGSimulator
  const examImagePath = getExamImagePath(question.image);

  // Reset image states and log debug info when question changes
  React.useEffect(() => {
    setImageLoaded(false);
    setImageError(false);
    console.log('📸 Exam Question Image Debug:');
    console.log('  - Original path:', question.image);
    console.log('  - Resolved path:', examImagePath);
    console.log('  - Full URL:', window.location.origin + examImagePath);
  }, [question.image, examImagePath]);

  // Reset zoom when modal opens/closes
  useEffect(() => {
    if (isImageZoomed) {
      setZoomLevel(1);
      setPosition({ x: 0, y: 0 });
    }
  }, [isImageZoomed]);

  // Zoom controls
  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.5, 5));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.5, 1));
    if (zoomLevel <= 1.5) {
      setPosition({ x: 0, y: 0 });
    }
  };

  const handleResetZoom = () => {
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
  };

  // Touch handlers for pinch-to-zoom
  const getTouchDistance = (touches: React.TouchList) => {
    if (touches.length < 2) return 0;
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      touchStartDistance.current = getTouchDistance(e.touches);
      e.preventDefault();
    } else if (e.touches.length === 1 && zoomLevel > 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y
      });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && touchStartDistance.current > 0) {
      const currentDistance = getTouchDistance(e.touches);
      const scale = currentDistance / touchStartDistance.current;
      const newZoom = Math.min(Math.max(zoomLevel * scale, 1), 5);
      setZoomLevel(newZoom);
      touchStartDistance.current = currentDistance;
      e.preventDefault();
    } else if (e.touches.length === 1 && isDragging && zoomLevel > 1) {
      setPosition({
        x: e.touches[0].clientX - dragStart.x,
        y: e.touches[0].clientY - dragStart.y
      });
      e.preventDefault();
    }
  };

  const handleTouchEnd = () => {
    touchStartDistance.current = 0;
    setIsDragging(false);
  };

  // Mouse handlers for desktop
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel > 1) {
      setIsDragging(true);
      setDragStart({
        x: e.clientX - position.x,
        y: e.clientY - position.y
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoomLevel > 1) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleOptionSelect = (optionIndex: number) => {
    if (isSubmitting) return;
    setSelectedOption(optionIndex);
  };

  const handleSubmit = async () => {
    if (selectedOption === null || isSubmitting) return;
    
    setIsSubmitting(true);
    onAnswerSelect(selectedOption);
  };

  const optionLabels = ['A', 'B', 'C', 'D'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      <Card className="bg-white backdrop-blur-sm border-2 border-purple-200 shadow-lg overflow-hidden max-w-3xl mx-auto">
        {/* Question Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-3">
          <div className="flex items-center justify-between">
            <motion.h2 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-xl font-bold text-white"
            >
              Question {questionNumber}
            </motion.h2>
            <motion.div
              animate={{
                scale: timeLeft <= 10 ? [1, 1.1, 1] : 1,
              }}
              transition={{ duration: 0.5, repeat: timeLeft <= 10 ? Infinity : 0 }}
              className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full"
            >
              <Clock className="w-4 h-4 text-white" />
              <span className="text-white font-bold">
                {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
              </span>
            </motion.div>
          </div>
        </div>

        <CardContent className="p-2 sm:p-4">
          {/* ECG Image with Zoom */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="mb-3 flex-shrink-0"
          >
            <div className="bg-white rounded-lg p-2 border-2 border-purple-200 relative group shadow-sm h-[160px] sm:h-[200px] max-h-[200px] flex items-center justify-center overflow-hidden">
              {!imageLoaded && !imageError && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full"></div>
                </div>
              )}
              {imageError && (
                <div className="text-red-500 text-center p-4">
                  <div className="text-2xl mb-2">⚠️</div>
                  <div className="text-sm">ECG Image not available</div>
                  <div className="text-xs text-gray-500 mt-1">{question.image}</div>
                </div>
              )}
              <img
                src={examImagePath}
                alt={`ECG for Question ${questionNumber}`}
                className={`w-full h-full max-h-[150px] sm:max-h-[180px] object-contain mx-auto rounded cursor-zoom-in transition-opacity duration-300 ${
                  imageLoaded ? 'opacity-100' : 'opacity-0'
                }`}
                onLoad={() => {
                  console.log('✅ ECG image loaded successfully:', examImagePath);
                  setImageLoaded(true);
                  setImageError(false);
                }}
                onClick={() => imageLoaded && setIsImageZoomed(true)}
                onError={(e) => {
                  console.error('❌ ECG image failed to load');
                  console.error('  - Original:', question.image);
                  console.error('  - Resolved:', examImagePath);
                  console.error('  - Full URL:', window.location.origin + examImagePath);
                  console.error('  - Check if file exists in public/ecg/best_ecg_images/');
                  setImageError(true);
                  setImageLoaded(false);
                }}
              />
              <div className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                Click to zoom
              </div>
            </div>
          </motion.div>

          {/* Zoomed Image Modal with Pinch-to-Zoom */}
          <AnimatePresence>
            {isImageZoomed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center overflow-hidden"
                onClick={() => setIsImageZoomed(false)}
              >
                {/* Close Button - Mobile Optimized */}
                <div className="absolute top-2 right-2 sm:top-4 sm:right-4 z-20" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsImageZoomed(false);
                    }}
                    className="bg-white/20 hover:bg-white/30 active:bg-white/40 text-white p-2 sm:p-3 rounded-full backdrop-blur-md transition-all shadow-lg border border-white/20"
                    title="Close"
                  >
                    <X className="w-5 h-5 sm:w-6 sm:h-6" />
                  </motion.button>
                </div>

                <div className="absolute bottom-16 sm:bottom-20 left-1/2 -translate-x-1/2 flex gap-2 sm:gap-3 z-10" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleZoomOut();
                    }}
                    disabled={zoomLevel <= 1}
                    className={`${
                      zoomLevel <= 1 ? 'bg-gray-600/50 cursor-not-allowed' : 'bg-white/20 hover:bg-white/30 active:bg-white/40'
                    } text-white p-2 sm:p-3 rounded-full backdrop-blur-md transition-all shadow-lg border border-white/20`}
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-5 h-5 sm:w-6 sm:h-6" />
                  </motion.button>

                  <div className="bg-white/20 text-white px-3 py-2 sm:px-4 sm:py-3 rounded-full backdrop-blur-md shadow-lg font-semibold min-w-[70px] sm:min-w-[80px] text-center text-sm sm:text-base border border-white/20">
                    {Math.round(zoomLevel * 100)}%
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleZoomIn();
                    }}
                    disabled={zoomLevel >= 5}
                    className={`${
                      zoomLevel >= 5 ? 'bg-gray-600/50 cursor-not-allowed' : 'bg-white/20 hover:bg-white/30 active:bg-white/40'
                    } text-white p-2 sm:p-3 rounded-full backdrop-blur-md transition-all shadow-lg border border-white/20`}
                    title="Zoom In"
                  >
                    <ZoomIn className="w-5 h-5 sm:w-6 sm:h-6" />
                  </motion.button>

                  {zoomLevel > 1 && (
                    <motion.button
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleResetZoom();
                      }}
                      className="bg-purple-500/80 hover:bg-purple-600/80 active:bg-purple-700/80 text-white px-3 py-2 sm:px-4 sm:py-3 rounded-full backdrop-blur-md transition-all shadow-lg font-medium text-sm sm:text-base border border-white/20"
                      title="Reset Zoom"
                    >
                      Reset
                    </motion.button>
                  )}
                </div>

                {/* Instructions */}
                <div className="absolute top-2 sm:top-4 left-1/2 -translate-x-1/2 z-10 max-w-[90vw]" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                  <motion.div
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="bg-black/60 text-white text-xs sm:text-sm px-3 py-1.5 sm:px-4 sm:py-2 rounded-full backdrop-blur-sm border border-white/20"
                  >
                    <span className="hidden sm:inline">📱 Pinch to zoom • Drag to pan • Tap to close</span>
                    <span className="sm:hidden">Pinch • Drag • Tap to close</span>
                  </motion.div>
                </div>

                {/* Zoomable Image Container */}
                <div
                  ref={imageRef}
                  className="relative w-full h-full flex items-center justify-center overflow-hidden touch-none select-none"
                  onClick={(e) => e.stopPropagation()}
                  onTouchStart={(e) => {
                    handleTouchStart(e);
                    e.stopPropagation();
                  }}
                  onTouchMove={(e) => {
                    handleTouchMove(e);
                    e.stopPropagation();
                  }}
                  onTouchEnd={(e) => {
                    handleTouchEnd();
                    e.stopPropagation();
                  }}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  style={{
                    cursor: zoomLevel > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default'
                  }}
                >
                  <motion.img
                    src={examImagePath}
                    alt={`ECG for Question ${questionNumber} - Zoomed`}
                    className="max-w-full max-h-[85vh] sm:max-h-[90vh] object-contain rounded-lg shadow-2xl pointer-events-none"
                    style={{
                      transform: `scale(${zoomLevel}) translate(${position.x / zoomLevel}px, ${position.y / zoomLevel}px)`,
                      transformOrigin: 'center center',
                      transition: isDragging ? 'none' : 'transform 0.2s ease-out'
                    }}
                    drag={false}
                  />
                </div>

                {/* Bottom Instructions */}
                <div className="absolute bottom-2 sm:bottom-4 left-1/2 -translate-x-1/2 bg-black/60 text-white text-xs sm:text-sm px-3 py-1.5 sm:px-4 sm:py-2 rounded-full backdrop-blur-sm border border-white/20" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
                  <span className="hidden sm:inline">Tap empty area to close</span>
                  <span className="sm:hidden">Tap to close</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Question Text */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-2 flex-shrink-0"
          >
            <h3 className="text-xs sm:text-sm font-semibold text-gray-800 mb-1">
              Based on the ECG above, what is the most likely diagnosis?
            </h3>
            {question.question && (
              <p className="text-gray-600 text-sm">
                {question.question}
              </p>
            )}
          </motion.div>

          {/* Options */}
          <div className="space-y-1.5 sm:space-y-2 mb-2 sm:mb-3 flex-shrink-0">
            <AnimatePresence>
              {question.options.map((option, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  onClick={() => handleOptionSelect(index)}
                  className={`
                    relative cursor-pointer p-2 sm:p-2.5 rounded-lg border-2 transition-all duration-200 touch-target
                    ${selectedOption === index
                      ? 'border-blue-500 bg-blue-50 shadow-md transform scale-[1.01]'
                      : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-25'
                    }
                    ${isSubmitting ? 'pointer-events-none opacity-70' : ''}
                  `}
                >
                  <div className="flex items-center gap-2 sm:gap-3">
                    {/* Option Label */}
                    <div className={`
                      w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm transition-colors flex-shrink-0
                      ${selectedOption === index
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-600'
                      }
                    `}>
                      {optionLabels[index]}
                    </div>

                    {/* Option Text */}
                    <div className="flex-1 min-w-0">
                      <p className={`
                        text-xs sm:text-sm font-medium transition-colors
                        ${selectedOption === index ? 'text-blue-800' : 'text-gray-700'}
                      `}>
                        {option}
                      </p>
                    </div>

                    {/* Selected Indicator */}
                    <AnimatePresence>
                      {selectedOption === index && (
                        <motion.div
                          initial={{ scale: 0, rotate: 180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          exit={{ scale: 0, rotate: 180 }}
                          transition={{ type: "spring", stiffness: 200, damping: 15 }}
                        >
                          <CheckCircle className="w-5 h-5 text-blue-500" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Ripple Effect */}
                  {selectedOption === index && (
                    <motion.div
                      initial={{ scale: 0, opacity: 0.5 }}
                      animate={{ scale: 4, opacity: 0 }}
                      transition={{ duration: 0.6 }}
                      className="absolute inset-0 bg-blue-400 rounded-xl pointer-events-none"
                    />
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Submit Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="flex justify-center mt-2 sm:mt-3 flex-shrink-0"
          >
            <Button
              onClick={handleSubmit}
              disabled={selectedOption === null || isSubmitting}
              className={`
                px-5 sm:px-6 py-2 sm:py-2.5 text-sm sm:text-base font-bold rounded-full transition-all duration-300 min-w-[160px] sm:min-w-[180px] touch-target
                ${selectedOption !== null && !isSubmitting
                  ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }
              `}
            >
              {isSubmitting ? (
                <motion.div
                  className="flex items-center gap-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                  />
                  Submitting...
                </motion.div>
              ) : (
                'Submit Answer'
              )}
            </Button>
          </motion.div>

          {/* Help Text */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0 }}
            className="text-center mt-4"
          >
            <p className="text-xs text-gray-500">
              Select your answer and click Submit to continue
            </p>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
};