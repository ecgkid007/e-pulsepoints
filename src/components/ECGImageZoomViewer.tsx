import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ZoomIn, ZoomOut } from 'lucide-react';

interface ECGImageZoomViewerProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  onLoad?: () => void;
  onError?: () => void;
}

/**
 * Premium ECG Image Zoom Viewer
 * Enhanced version with pinch-to-zoom, pan, and smooth interactions
 * Based on Premium Exam QuestionCard zoom implementation
 */
export const ECGImageZoomViewer: React.FC<ECGImageZoomViewerProps> = ({
  src,
  alt,
  className = '',
  containerClassName = '',
  onLoad,
  onError,
}) => {
  const [isImageZoomed, setIsImageZoomed] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const touchStartDistance = useRef<number>(0);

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

  const handleImageLoad = () => {
    setImageLoaded(true);
    setImageError(false);
    onLoad?.();
  };

  const handleImageError = () => {
    setImageLoaded(false);
    setImageError(true);
    onError?.();
  };

  return (
    <>
      {/* Main Image Container */}
      <div
        className={`relative overflow-hidden rounded-lg bg-gray-900/50 ${containerClassName}`}
        onClick={() => imageLoaded && !imageError && setIsImageZoomed(true)}
      >
        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
          </div>
        )}

        {imageError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-red-300 text-center p-4">
            <div className="text-lg mb-2">⚠️</div>
            <div className="text-sm">Image failed to load</div>
          </div>
        )}

        <img
          src={src}
          alt={alt}
          className={`w-full h-full object-contain cursor-zoom-in transition-opacity duration-300 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          } ${className}`}
          onLoad={handleImageLoad}
          onError={handleImageError}
          draggable={false}
        />

        {imageLoaded && !imageError && (
          <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
            <div className="bg-black/70 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-2">
              <ZoomIn className="w-4 h-4" />
              Click to zoom
            </div>
          </div>
        )}
      </div>

      {/* Zoomed Image Modal */}
      <AnimatePresence>
        {isImageZoomed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center overflow-hidden"
            onClick={() => setIsImageZoomed(false)}
          >
            {/* Close Button */}
            <div className="absolute top-2 right-2 sm:top-4 sm:right-4 z-20">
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

            {/* Zoom Controls */}
            <div className="absolute bottom-16 sm:bottom-20 left-1/2 -translate-x-1/2 flex gap-2 sm:gap-3 z-10">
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
            </div>

            {/* Zoomable Image */}
            <motion.div
              className="relative w-full h-full flex items-center justify-center p-4 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              style={{
                cursor: zoomLevel > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default'
              }}
            >
              <motion.img
                src={src}
                alt={alt}
                className="max-w-none select-none"
                style={{
                  transform: `translate(${position.x}px, ${position.y}px) scale(${zoomLevel})`,
                  transformOrigin: 'center',
                  maxHeight: '90vh',
                  maxWidth: '90vw',
                  objectFit: 'contain'
                }}
                draggable={false}
              />
            </motion.div>

            {/* Zoom Instructions */}
            <div className="absolute top-16 left-1/2 -translate-x-1/2 text-white/70 text-xs sm:text-sm text-center px-4">
              <p className="hidden sm:block">Scroll to zoom • Drag to pan</p>
              <p className="sm:hidden">Pinch to zoom • Drag to pan</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ECGImageZoomViewer;
