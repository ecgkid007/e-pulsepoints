/**
 * ShareModal Component
 * Modal with social sharing options and beautiful preview card
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageCircle, Twitter, Facebook, Linkedin, Instagram, Copy, Download, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { ShareCard } from './ShareCard';
import { share, ShareableContent, generateShareCardBlob, shareNative } from '@/services/socialShare.service';
import { cn } from '@/lib/utils';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: ShareableContent;
}

const socialPlatforms = [
  { id: 'whatsapp', name: 'WhatsApp', icon: MessageCircle, color: 'bg-green-500 hover:bg-green-600', platform: 'whatsapp' as const },
  { id: 'twitter', name: 'Twitter', icon: Twitter, color: 'bg-sky-500 hover:bg-sky-600', platform: 'twitter' as const },
  { id: 'facebook', name: 'Facebook', icon: Facebook, color: 'bg-blue-600 hover:bg-blue-700', platform: 'facebook' as const },
  { id: 'linkedin', name: 'LinkedIn', icon: Linkedin, color: 'bg-blue-700 hover:bg-blue-800', platform: 'linkedin' as const },
  { id: 'instagram', name: 'Instagram', icon: Instagram, color: 'bg-gradient-to-tr from-purple-600 via-pink-600 to-orange-500 hover:opacity-90', platform: 'instagram' as const },
  { id: 'copy', name: 'Copy Link', icon: Copy, color: 'bg-gray-600 hover:bg-gray-700', platform: 'copy' as const },
  { id: 'download', name: 'Download', icon: Download, color: 'bg-indigo-600 hover:bg-indigo-700', platform: 'download' as const },
];

export function ShareModal({ isOpen, onClose, content }: ShareModalProps) {
  const [sharing, setSharing] = useState(false);

  const handleShare = async (platform: typeof socialPlatforms[number]['platform']) => {
    setSharing(true);

    try {
      const success = await share({ platform, content });

      if (success) {
        toast({
          title: '🎉 Shared Successfully!',
          description: platform === 'copy' 
            ? 'Link copied to clipboard!' 
            : platform === 'download'
            ? 'Image downloaded successfully!'
            : `Shared to ${platform}!`,
          variant: 'default'
        });

        // Close modal after successful share (except for download/copy)
        if (platform !== 'download' && platform !== 'copy') {
          setTimeout(onClose, 1000);
        }
      } else {
        toast({
          title: 'Share Failed',
          description: 'Unable to share. Please try again.',
          variant: 'destructive'
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setSharing(false);
    }
  };

  const handleNativeShare = async () => {
    setSharing(true);
    
    try {
      const imageBlob = await generateShareCardBlob('share-card');
      const success = await shareNative(content, imageBlob || undefined);

      if (success) {
        toast({
          title: '🎉 Shared!',
          description: 'Successfully shared your achievement!',
          variant: 'default'
        });
        setTimeout(onClose, 1000);
      }
    } catch (error) {
      // Fallback to manual sharing
      console.log('Native share not available, showing options');
    } finally {
      setSharing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div 
              className="bg-background rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Share2 className="w-6 h-6" />
                    Share Your Achievement
                  </h2>
                  <p className="text-muted-foreground text-sm mt-1">
                    Show off your progress to friends!
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onClose}
                  className="rounded-full"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6">
                {/* Preview Card */}
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 rounded-2xl p-6">
                  <ShareCard content={content} />
                </div>

                {/* Native Share Button (Mobile) */}
                {navigator.share && (
                  <Button
                    onClick={handleNativeShare}
                    disabled={sharing}
                    className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                  >
                    <Share2 className="w-5 h-5 mr-2" />
                    Share
                  </Button>
                )}

                {/* Social Platform Buttons */}
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                    Share to
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {socialPlatforms.map((platform) => (
                      <motion.div
                        key={platform.id}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Button
                          onClick={() => handleShare(platform.platform)}
                          disabled={sharing}
                          className={cn(
                            'w-full h-20 flex flex-col items-center justify-center gap-2 text-white border-0',
                            platform.color
                          )}
                        >
                          <platform.icon className="w-6 h-6" />
                          <span className="text-xs font-medium">{platform.name}</span>
                        </Button>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Tips */}
                <div className="bg-blue-50 dark:bg-blue-950/20 rounded-xl p-4 text-sm">
                  <div className="flex items-start gap-3">
                    <div className="text-2xl">💡</div>
                    <div>
                      <div className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                        Sharing Tips
                      </div>
                      <ul className="text-blue-700 dark:text-blue-300 space-y-1 text-xs">
                        <li>• <strong>Instagram:</strong> Downloads image to share in Stories</li>
                        <li>• <strong>Copy Link:</strong> Paste anywhere you want</li>
                        <li>• <strong>Download:</strong> Save as image to your device</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
