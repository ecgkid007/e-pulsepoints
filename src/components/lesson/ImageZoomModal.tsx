import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ZoomIn, ZoomOut, RotateCw } from 'lucide-react';
import { Button } from '../ui/button';
import { toast } from '../ui/use-toast';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

interface ImageZoomModalProps {
  imageUrl: string;
  isOpen: boolean;
  onClose: () => void;
}

export const ImageZoomModal: React.FC<ImageZoomModalProps> = ({
  imageUrl,
  isOpen,
  onClose,
}) => {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const imageRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Touch handling for pinch-to-zoom
  const [touches, setTouches] = useState<React.TouchList | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setScale(1);
      setPosition({ x: 0, y: 0 });
      setRotation(0);
    }
  }, [isOpen]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY * -0.01;
    const newScale = Math.min(Math.max(0.5, scale + delta), 5);
    setScale(newScale);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      setTouches(e.touches);
    } else if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y,
      });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && touches && touches.length === 2) {
      // Pinch to zoom
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const prevTouch1 = touches[0];
      const prevTouch2 = touches[1];

      const prevDistance = Math.hypot(
        prevTouch1.clientX - prevTouch2.clientX,
        prevTouch1.clientY - prevTouch2.clientY
      );
      const currentDistance = Math.hypot(
        touch1.clientX - touch2.clientX,
        touch1.clientY - touch2.clientY
      );

      const delta = (currentDistance - prevDistance) * 0.01;
      const newScale = Math.min(Math.max(0.5, scale + delta), 5);
      setScale(newScale);
      setTouches(e.touches);
    } else if (e.touches.length === 1 && isDragging) {
      // Pan
      setPosition({
        x: e.touches[0].clientX - dragStart.x,
        y: e.touches[0].clientY - dragStart.y,
      });
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    setTouches(null);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const zoomIn = () => {
    setScale(Math.min(scale + 0.5, 5));
  };

  const zoomOut = () => {
    setScale(Math.max(scale - 0.5, 0.5));
  };

  const resetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
    setRotation(0);
  };

  const rotate = () => {
    setRotation((rotation + 90) % 360);
  };

  const generateShareCard = async (): Promise<string> => {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      img.onload = () => {
        // Set canvas size to accommodate image + branding
        canvas.width = Math.max(img.width, 1200);
        canvas.height = img.height + 200; // Extra space for branding
        const ctx = canvas.getContext('2d')!;

        // Background gradient
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, '#6366f1');
        gradient.addColorStop(0.5, '#8b5cf6');
        gradient.addColorStop(1, '#d946ef');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // White content box
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.roundRect(20, 20, canvas.width - 40, canvas.height - 40, 20);
        ctx.fill();

        // Draw the image centered
        const imgX = (canvas.width - img.width) / 2;
        ctx.drawImage(img, imgX, 60, img.width, img.height);

        // Branding at bottom
        ctx.fillStyle = '#6366f1';
        ctx.font = 'bold 40px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('E-Pulsepoints', canvas.width / 2, canvas.height - 100);
        
        ctx.fillStyle = '#8b5cf6';
        ctx.font = '24px Arial, sans-serif';
        ctx.fillText('🔗 app.ecgkid.com | #ECGLearning', canvas.width / 2, canvas.height - 55);

        resolve(canvas.toDataURL('image/png'));
      };

      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = imageUrl;
    });
  };

  const handleDownload = async () => {
    try {
      const dataUrl = await generateShareCard();
      
      if (Capacitor.isNativePlatform()) {
        // Mobile: Save to device using Capacitor Filesystem
        const base64Data = dataUrl.split(',')[1];
        const fileName = `ecgkid-image-${Date.now()}.png`;
        
        await Filesystem.writeFile({
          path: fileName,
          data: base64Data,
          directory: Directory.Documents
        });
        
        toast({ 
          title: "✓ Downloaded!", 
          description: "Image saved to Documents folder",
          duration: 3000 
        });
      } else {
        // Web: Traditional download
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `ecgkid-image-${Date.now()}.png`;
        link.click();
        toast({ 
          title: "✓ Downloaded!", 
          description: "Image saved to your device",
          duration: 3000 
        });
      }
    } catch (error) {
      console.error('Download error:', error);
      toast({ 
        title: "Error", 
        description: "Failed to download image", 
        variant: "destructive" 
      });
    }
  };

  const handleShare = async () => {
    try {
      const dataUrl = await generateShareCard();
      
      if (Capacitor.isNativePlatform()) {
        // Native share on mobile
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], `ecgkid-image-${Date.now()}.png`, { type: 'image/png' });
        const reader = new FileReader();
        
        reader.onloadend = async () => {
          try {
            await Share.share({
              title: 'E-Pulsepoints - ECG Learning',
              text: 'Check out this ECG learning image from E-Pulsepoints! 📚❤️',
              url: reader.result as string,
              dialogTitle: 'Share ECG Image'
            });
            toast({ 
              title: "✓ Shared!", 
              description: "Opening share options...",
              duration: 3000 
            });
          } catch (shareError) {
            console.error('Native share error:', shareError);
            // Fallback to download
            handleDownload();
          }
        };
        reader.readAsDataURL(file);
      } else {
        // Web share API
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], `ecgkid-image-${Date.now()}.png`, { type: 'image/png' });
        
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'E-Pulsepoints - ECG Learning',
            text: 'Check out this ECG learning image from E-Pulsepoints! 📚❤️'
          });
          toast({ 
            title: "✓ Shared!", 
            description: "Opening share options...",
            duration: 3000 
          });
        } else {
          // Fallback to download
          handleDownload();
          toast({ 
            title: "Share not available", 
            description: "Image downloaded instead",
            duration: 3000 
          });
        }
      }
    } catch (error) {
      console.error('Share error:', error);
      toast({ 
        title: "Error", 
        description: "Failed to share. Try downloading instead.", 
        variant: "destructive" 
      });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/95 flex flex-col"
          onClick={onClose}
        >
          {/* Top Action Bar */}
          <motion.div
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            exit={{ y: -100 }}
            className="flex items-center justify-between p-4 bg-gradient-to-b from-black/50 to-transparent"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="lg"
                onClick={onClose}
                className="bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-sm"
              >
                <X className="w-6 h-6" />
              </Button>
            </div>
          </motion.div>

          {/* Image Container */}
          <div
            ref={containerRef}
            className="flex-1 flex items-center justify-center overflow-hidden cursor-move"
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onClick={(e) => e.stopPropagation()}
          >
            <motion.img
              ref={imageRef}
              src={imageUrl}
              alt="Zoomed ECG"
              className="max-w-[90vw] max-h-[90vh] object-contain select-none"
              style={{
                transform: `scale(${scale}) translate(${position.x / scale}px, ${position.y / scale}px) rotate(${rotation}deg)`,
                cursor: isDragging ? 'grabbing' : 'grab',
              }}
              draggable={false}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.3 }}
            />
          </div>

          {/* Bottom Control Bar */}
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="flex items-center justify-center gap-3 p-4 bg-gradient-to-t from-black/50 to-transparent"
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              variant="ghost"
              size="lg"
              onClick={zoomOut}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-sm"
            >
              <ZoomOut className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="lg"
              onClick={resetZoom}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-sm px-6"
            >
              <span className="font-bold">{Math.round(scale * 100)}%</span>
            </Button>
            <Button
              variant="ghost"
              size="lg"
              onClick={zoomIn}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-sm"
            >
              <ZoomIn className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="lg"
              onClick={rotate}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-sm"
            >
              <RotateCw className="w-5 h-5" />
            </Button>
          </motion.div>

          {/* Pinch to Zoom Hint */}
          {Capacitor.isNativePlatform() && scale === 1 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            >
              <div className="bg-black/70 text-white px-6 py-3 rounded-full text-sm font-medium backdrop-blur-sm border border-white/20">
                👆 Pinch to zoom • Drag to pan
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ImageZoomModal;
