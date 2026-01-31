// Announcement Banner Component for Community Feed
import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, ExternalLink } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { CommunityAnnouncement } from '@/types/announcement';
import { ANNOUNCEMENT_ICONS, PRIORITY_GRADIENTS } from '@/types/announcement';
import { cn } from '@/lib/utils';

interface AnnouncementBannerProps {
  announcement: CommunityAnnouncement;
  onAction: () => void;
  onDismiss: () => void;
  onView?: () => void;
}

export const AnnouncementBanner: React.FC<AnnouncementBannerProps> = ({
  announcement,
  onAction,
  onDismiss,
  onView
}) => {
  const bannerRef = useRef<HTMLDivElement>(null);
  const viewTracked = useRef(false);

  // Track view when banner becomes visible
  useEffect(() => {
    if (!viewTracked.current && onView) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            onView();
            viewTracked.current = true;
            observer.disconnect();
          }
        },
        { threshold: 0.5 }
      );

      if (bannerRef.current) {
        observer.observe(bannerRef.current);
      }

      return () => observer.disconnect();
    }
  }, [onView]);

  const icon = ANNOUNCEMENT_ICONS[announcement.icon] || '🔔';
  const gradient = PRIORITY_GRADIENTS[announcement.priority];
  const isHighPriority = announcement.priority === 'high';
  const hasActionButton = announcement.actionButton && announcement.actionButton.type !== 'none';

  return (
    <AnimatePresence>
      <motion.div
        ref={bannerRef}
        initial={{ opacity: 0, y: -20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.95 }}
        transition={{
          type: 'spring',
          stiffness: 300,
          damping: 30
        }}
        className="mb-3 relative overflow-hidden"
      >
        {/* Compact Banner with Red Gradient */}
        <div className={cn(
          "relative rounded-xl shadow-md border",
          isHighPriority ? "border-red-300" : "border-red-200",
          "bg-gradient-to-r from-red-500 via-red-600 to-orange-500"
        )}>
          {/* Animated background pattern */}
          <motion.div
            className="absolute inset-0 opacity-10"
            animate={{
              backgroundPosition: ['0% 0%', '100% 100%'],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: 'linear'
            }}
            style={{
              backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
              backgroundSize: '20px 20px'
            }}
          />

          <div className="relative p-3">
            {/* Main Content - Flex Container */}
            <div className="flex items-start gap-3">
              {/* Left Side - Content */}
              <div className="flex-1 min-w-0">
                {/* Compact Header */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 flex-1">
                    {/* Animated Icon */}
                    <motion.div
                      animate={isHighPriority ? {
                        scale: [1, 1.15, 1],
                        rotate: [0, 5, -5, 0]
                      } : {}}
                      transition={{
                        duration: 2,
                        repeat: isHighPriority ? Infinity : 0,
                        ease: 'easeInOut'
                      }}
                      className="text-2xl flex-shrink-0 drop-shadow-lg"
                    >
                      {icon}
                    </motion.div>

                    {/* Title and Priority Badge */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-white drop-shadow-md">
                          {announcement.title}
                        </h3>
                        {announcement.isPinned && (
                          <Badge variant="secondary" className="text-xs px-1.5 py-0 bg-white/20 text-white border-white/30">
                            📌
                          </Badge>
                        )}
                        {isHighPriority && (
                          <Badge className="bg-yellow-400 text-yellow-900 text-xs px-1.5 py-0 font-bold border-yellow-500">
                            ⚡
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Dismiss Button */}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onDismiss}
                    className="flex-shrink-0 h-6 w-6 p-0 hover:bg-white/20 rounded-full transition-all"
                    aria-label="Dismiss announcement"
                  >
                    <X className="w-3.5 h-3.5 text-white" />
                  </Button>
                </div>

                {/* Compact Message */}
                <p className="text-white/95 text-xs leading-relaxed mb-2 drop-shadow-sm line-clamp-2">
                  {announcement.message}
                </p>

                {/* Action Button - Supports Internal & External Navigation */}
                {hasActionButton && (
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      onClick={async (e) => {
                        e.stopPropagation();
                        const actionButton = announcement.actionButton!;
                        
                        console.log('🔘 Action button clicked');
                        console.log('📦 Action button data:', actionButton);
                        
                        // Handle external URLs
                        if (actionButton.type === 'external' && actionButton.externalUrl) {
                          const url = actionButton.externalUrl;
                          console.log('🌐 Opening external URL:', url);
                          
                          try {
                            if (actionButton.openInBrowser) {
                              // Open in device browser (Chrome/Safari)
                              if (Capacitor.isNativePlatform()) {
                                await Browser.open({ url });
                                console.log('✅ Opened in device browser');
                              } else {
                                window.open(url, '_blank');
                                console.log('✅ Opened in new tab');
                              }
                            } else {
                              // Open in in-app webview
                              window.location.href = url;
                              console.log('✅ Opened in app webview');
                            }
                          } catch (error) {
                            console.error('❌ Error opening external URL:', error);
                          }
                        } 
                        // Handle internal navigation
                        else if (actionButton.type === 'internal' || actionButton.destination) {
                          console.log('📱 Internal navigation to:', actionButton.destination || actionButton.target);
                          onAction();
                        } 
                        // Fallback
                        else {
                          console.log('🎯 Default action handler');
                          onAction();
                        }
                      }}
                      size="sm"
                      className={cn(
                        "rounded-full font-semibold shadow-md hover:shadow-lg transition-all text-xs h-8 px-3",
                        "bg-white text-red-600 hover:bg-white/90"
                      )}
                    >
                      {announcement.actionButton!.text || announcement.actionButton!.label || 'View'}
                      {announcement.actionButton!.type === 'external' ? (
                        <ExternalLink className="w-3 h-3 ml-1.5" />
                      ) : (
                        <ArrowRight className="w-3 h-3 ml-1.5" />
                      )}
                    </Button>
                  </motion.div>
                )}
              </div>

              {/* Right Side - Image (if exists) */}
              {announcement.imageUrl && (
                <div className="w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0">
                  <img
                    src={announcement.imageUrl}
                    alt={announcement.title}
                    className="w-full h-full object-cover rounded-lg shadow-md border-2 border-white/30"
                    onError={(e) => {
                      console.error('❌ Failed to load announcement image:', announcement.imageUrl);
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

// Helper function to format time ago
function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 0) return `${diffDays}d ago`;
  if (diffHours > 0) return `${diffHours}h ago`;
  if (diffMins > 0) return `${diffMins}m ago`;
  return 'Just now';
}

export default AnnouncementBanner;
