import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Diamond, Zap, Download, Sparkles, Star, Gift, Trophy, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Confetti from 'react-confetti';
import { toast } from '@/components/ui/use-toast';
import { auth } from '@/firebase';
import { FirebaseStorageUrlHelper } from '@/utils/firebaseStorageUrlHelper';
import { Capacitor } from '@capacitor/core';

export interface PurchasedItem {
  type: 'hearts' | 'gems' | 'pulsepoints' | 'xp' | 'digital' | 'ecgAnalysis';
  amount: number;
  name: string;
  description?: string;
  downloadUrl?: string;
  fileSize?: string;
  productId?: string;
}

interface ProductConfirmationPopupProps {
  isOpen: boolean;
  onClose: () => void;
  items: PurchasedItem[];
  onDownload?: () => void;
}

export const ProductConfirmationPopup: React.FC<ProductConfirmationPopupProps> = ({
  isOpen,
  onClose,
  items,
  onDownload
}) => {
  const [stage, setStage] = useState<'pack' | 'opening' | 'reveal'>('pack');
  const [showConfetti, setShowConfetti] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [sendingFeedback, setSendingFeedback] = useState(false);

  const handleSendFeedback = async (item: PurchasedItem) => {
    const user = auth.currentUser;
    if (!user?.email) {
      toast({
        title: 'Email Required',
        description: 'Please sign in with an email to send feedback.',
        variant: 'destructive'
      });
      return;
    }

    setSendingFeedback(true);
    try {
      const result = await EmailService.sendFeedbackEmail(user.email, item.name);

      if (result.success) {
        toast({
          title: 'Feedback Form Opened',
          description: 'Thank you for sharing your experience!',
        });
      } else {
        toast({
          title: 'Failed to Open Feedback',
          description: result.message,
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Failed to send feedback:', error);
      toast({
        title: 'Error',
        description: 'Failed to open feedback form.',
        variant: 'destructive'
      });
    } finally {
      setSendingFeedback(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setStage('pack');
      setShowConfetti(false);

      // Auto-open pack animation
      const timer1 = setTimeout(() => setStage('opening'), 500);
      const timer2 = setTimeout(() => {
        setStage('reveal');
        setShowConfetti(true);
      }, 2000);

      // Stop confetti after 4 seconds
      const timer3 = setTimeout(() => setShowConfetti(false), 6000);

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
        clearTimeout(timer3);
      };
    }
  }, [isOpen]);

  const getIconForType = (type: string) => {
    switch (type) {
      case 'hearts':
        return <Heart className="w-16 h-16 text-red-500 fill-red-500" />;
      case 'gems':
        return <Diamond className="w-16 h-16 text-cyan-500 fill-cyan-500" />;
      case 'pulsepoints':
        return <Zap className="w-16 h-16 text-yellow-500 fill-yellow-500" />;
      case 'xp':
        return <Star className="w-16 h-16 text-purple-500 fill-purple-500" />;
      case 'digital':
        return <Download className="w-16 h-16 text-indigo-500" />;
      case 'ecgAnalysis':
        return <Trophy className="w-16 h-16 text-green-500" />;
      default:
        return <Gift className="w-16 h-16 text-pink-500" />;
    }
  };

  const getGradientForType = (type: string) => {
    switch (type) {
      case 'hearts':
        return 'from-red-400 to-pink-600';
      case 'gems':
        return 'from-cyan-400 to-blue-600';
      case 'pulsepoints':
        return 'from-yellow-400 to-orange-600';
      case 'xp':
        return 'from-purple-400 to-indigo-600';
      case 'digital':
        return 'from-indigo-400 to-purple-600';
      case 'ecgAnalysis':
        return 'from-green-400 to-emerald-600';
      default:
        return 'from-pink-400 to-rose-600';
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
      >
        {/* Confetti */}
        {showConfetti && (
          <Confetti
            width={window.innerWidth}
            height={window.innerHeight}
            recycle={false}
            numberOfPieces={400}
            gravity={0.3}
          />
        )}

        {/* Pack Opening Animation */}
        {stage === 'pack' && (
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.5, opacity: 0 }}
            className="relative"
          >
            <motion.div
              animate={{
                rotate: [0, -10, 10, -10, 10, 0],
                scale: [1, 1.05, 1, 1.05, 1]
              }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="w-64 h-64 bg-gradient-to-br from-yellow-400 via-orange-500 to-pink-600 rounded-3xl shadow-2xl flex items-center justify-center"
            >
              <Gift className="w-32 h-32 text-white drop-shadow-2xl" />
            </motion.div>
          </motion.div>
        )}

        {/* Opening Stage */}
        {stage === 'opening' && (
          <motion.div
            initial={{ scale: 1 }}
            animate={{ scale: [1, 1.2, 0.8, 1.5], opacity: [1, 1, 1, 0] }}
            className="relative"
          >
            <div className="w-64 h-64 bg-gradient-to-br from-yellow-400 via-orange-500 to-pink-600 rounded-3xl shadow-2xl flex items-center justify-center">
              <Sparkles className="w-32 h-32 text-white animate-spin" />
            </div>
          </motion.div>
        )}

        {/* Reveal Stage */}
        {stage === 'reveal' && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md max-h-[80vh] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 relative overflow-hidden">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"
              />
              
              {/* Dr. Pulse Mascot */}
              <motion.div
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
              >
                <motion.img
                  src="/images/mascots/heart-mascot-celebrating.png"
                  alt="Heart Mascot Celebrating"
                  className="w-24 h-24 mx-auto mb-4 drop-shadow-2xl"
                  animate={{
                    y: [0, -10, 0],
                    rotate: [0, 10, -10, 0]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity
                  }}
                />
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-3xl font-black text-white text-center"
                style={{ fontFamily: '"DM Sans", "Nunito", sans-serif' }}
              >
                PURCHASE COMPLETE! 🎉
              </motion.h2>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {items.map((item, index) => (
                <motion.div
                  key={item.productId || `${item.type}-${item.name}-${index}`}
                  initial={{ x: -100, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.4 + index * 0.1, type: 'spring' }}
                  className={`bg-gradient-to-br ${getGradientForType(item.type)} rounded-2xl p-6 text-white shadow-lg`}
                >
                  <div className="flex items-center gap-4">
                    <motion.div
                      animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 360]
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'easeInOut'
                      }}
                    >
                      {getIconForType(item.type)}
                    </motion.div>

                    <div className="flex-1">
                      <div className="text-2xl font-black">
                        {item.type === 'digital' ? '' : `+${item.amount}`} {item.name}
                      </div>
                      {item.description && (
                        <div className="text-sm opacity-90 mt-1">{item.description}</div>
                      )}
                      {item.fileSize && (
                        <div className="text-xs opacity-75 mt-1">Size: {item.fileSize}</div>
                      )}
                    </div>
                  </div>

                  {/* Download & Email Buttons for Digital Products */}
                  {item.type === 'digital' && item.downloadUrl && (
                    <div className="mt-4 space-y-2">
                      <motion.button
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        disabled={downloading}
                        onClick={async () => {
                          if (downloading) return; // Prevent double-clicks
                          
                          setDownloading(true);
                          
                          const timeoutId = setTimeout(() => {
                            // Safety timeout - reset after 5 seconds
                            console.warn('⚠️ Download took too long, resetting state');
                            setDownloading(false);
                          }, 5000);
                          
                          try {
                            console.log('📥 Starting download from:', item.downloadUrl);
                            console.log('📱 Platform:', Capacitor.getPlatform());
                            console.log('🔍 Is Native?', Capacitor.isNativePlatform());
                            
                            if (!item.downloadUrl) {
                              throw new Error('Download URL is missing');
                            }
                            
                            await FirebaseStorageUrlHelper.triggerDownload(
                              item.downloadUrl,
                              `${item.name.replace(/[^a-zA-Z0-9\s-]/g, '')}.pdf`
                            );
                            
                            console.log('✅ Download triggered successfully');
                            
                            toast({
                              title: '✅ Download Complete!',
                              description: Capacitor.isNativePlatform() 
                                ? 'File saved to your device. Check Documents folder or use the Share dialog to open it.' 
                                : 'Your file is downloading...',
                              duration: 5000,
                            });
                          } catch (error) {
                            console.error('❌ Download failed:', error);
                            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
                            console.error('❌ Error details:', errorMessage);
                            
                            toast({
                              title: '❌ Download Failed',
                              description: Capacitor.isNativePlatform()
                                ? `${errorMessage}. Try the Email option to receive the file via email.`
                                : errorMessage,
                              variant: 'destructive',
                              duration: 7000,
                            });
                          } finally {
                            clearTimeout(timeoutId);
                            setDownloading(false);
                          }
                        }}
                        className="w-full bg-white/20 hover:bg-white/30 active:bg-white/40 backdrop-blur-sm text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {downloading ? (
                          <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Opening...</span>
                          </>
                        ) : (
                          <>
                            <Download className="w-5 h-5" />
                            Download Now
                          </>
                        )}
                      </motion.button>
                    </div>
                  )}
                </motion.div>
              ))}

              {/* Success Message */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + items.length * 0.1 }}
                className="text-center text-gray-600 text-sm"
              >
                <p className="font-semibold">
                  {items.some(i => i.type === 'digital') 
                    ? 'Your purchase has been added to Downloads!' 
                    : 'Items added to your account!'}
                </p>
                <p className="mt-1 italic">
                  "Every purchase supports your learning journey! 💙"
                </p>
              </motion.div>

              {/* Continue Button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + items.length * 0.1 }}
              >
                <Button
                  onClick={onClose}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-black py-6 rounded-2xl text-lg shadow-xl"
                  style={{ fontFamily: '"DM Sans", "Nunito", sans-serif' }}
                >
                  AWESOME! 🚀
                </Button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};
