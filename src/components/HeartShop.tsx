import React, { useState, useEffect } from 'react';
import { X, Heart, ShoppingCart, Zap, Crown } from 'lucide-react';
import { billingService, HEART_PACKS } from '../services/BillingService.ts';
import { toast } from '@/components/ui/use-toast';
import { useNavigate } from 'react-router-dom';
import { useRewardedAd } from '@/hooks/useRewardedAd';

interface HeartShopProps {
  isOpen: boolean;
  onClose: () => void;
  onPurchaseSuccess?: (hearts: number) => void;
}

const HeartShop: React.FC<HeartShopProps> = ({ isOpen, onClose, onPurchaseSuccess }) => {
  const [purchasing, setPurchasing] = useState(false);
  const [billingInitialized, setBillingInitialized] = useState(false);
  const [modalHearts, setModalHearts] = useState(0);
  const [watchingAd, setWatchingAd] = useState(false);
  const navigate = useNavigate();
  const { watchAdForHeart } = useRewardedAd();

  // Subscribe to heart updates (modal reflects real-time count)
  useEffect(() => {
    const setupHeartListener = async () => {
      const { heartManager } = await import('@/services/heartManager');
      
      const handleHeartsUpdate = (count: number) => {
        setModalHearts(count);
        
        // Auto-close modal when hearts > 0
        if (count > 0 && isOpen) {
          console.log('✅ Hearts restored, auto-closing modal in 1.5s');
          setTimeout(() => onClose(), 1500);
        }
      };
      
      setModalHearts(heartManager.getHearts());
      heartManager.on('heartsUpdated', handleHeartsUpdate);
      
      return () => {
        heartManager.off('heartsUpdated', handleHeartsUpdate);
      };
    };
    
    const cleanup = setupHeartListener();
    return () => {
      cleanup.then(fn => fn && fn());
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    const initializeBilling = async () => {
      try {
        const initialized = await billingService.initialize();
        setBillingInitialized(initialized);
        if (!initialized) {
          console.warn('⚠️ Google Play Billing not available');
        }
      } catch (error) {
        console.error('❌ Failed to initialize billing:', error);
        setBillingInitialized(false);
      }
    };

    if (isOpen) {
      initializeBilling();
    }
  }, [isOpen]);

  const handleHeartPurchase = async (heartPack: typeof HEART_PACKS[0]) => {
    if (!billingInitialized) {
      toast({
        title: "Billing Not Available",
        description: "Google Play Billing is not available on this device. Please try again later.",
        variant: "destructive",
        duration: 4000,
      });
      return;
    }

    setPurchasing(true);

    try {
      console.log(`💖 Starting heart purchase for ${heartPack.name}...`);
      const result = await billingService.purchaseHeartPack(heartPack.productId);
      
      if (result.success) {
        toast({
          title: "Hearts Purchased! 💖",
          description: result.message,
          duration: 6000,
        });

        // Event system will auto-update UI and auto-close modal
        // No manual refresh needed - HeartManager handles everything
      } else {
        toast({
          title: "Purchase Failed",
          description: result.message,
          variant: "destructive",
          duration: 4000,
        });
      }
    } catch (error) {
      console.error('❌ Heart purchase error:', error);
      toast({
        title: "Purchase Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
        duration: 4000,
      });
    } finally {
      setPurchasing(false);
    }
  };

  const handleStoreNavigation = () => {
    onClose();
    navigate('/store');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-[9999] p-0 sm:p-4">
      <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-md sm:w-full max-h-[85vh] sm:max-h-[90vh] overflow-y-auto animate-slide-up safe-bottom">
        {/* Header - Compact */}
        <div className="bg-gradient-to-r from-pink-500 to-red-500 text-white p-4 sm:p-5 rounded-t-3xl sm:rounded-t-2xl relative">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 hover:bg-white/20 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="text-center">
            <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto mb-2 bg-white/20 rounded-full flex items-center justify-center">
              <Heart className="w-6 h-6 sm:w-7 sm:h-7 text-white fill-white animate-pulse" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold mb-1">Out of Hearts!</h2>
            <p className="text-white/90 text-xs sm:text-sm mb-1">
              Get hearts to continue learning
            </p>
            <p className="text-white/80 text-xs font-semibold">
              Current: {modalHearts}/5 ❤️
            </p>
          </div>
        </div>

        {/* Heart Packs - Mobile Optimized */}
        <div className="p-3 sm:p-4 space-y-3">
          <div className="text-center mb-2">
            <p className="text-gray-600 text-xs sm:text-sm">
              ⏰ Hearts regenerate after 24 hours
            </p>
          </div>
          
          {/* Watch Ad for 1 Heart - Prominent Free Option */}
          <div className="border-2 border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-3 shadow-md">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-1">
                <Heart className="w-5 h-5 sm:w-6 sm:h-6 text-pink-500 fill-pink-500 flex-shrink-0" />
                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base leading-tight">Watch Ad for 1 Heart</h3>
                  <p className="text-gray-600 text-xs leading-tight mt-0.5">
                    Free & instant!
                  </p>
                </div>
              </div>
              <button
                onClick={async () => {
                  if (watchingAd) return;
                  setWatchingAd(true);
                  try {
                    await watchAdForHeart();
                    // Event system handles auto-close
                  } catch (error) {
                    console.error('❌ Ad watch failed:', error);
                  } finally {
                    setWatchingAd(false);
                  }
                }}
                disabled={watchingAd}
                className={`px-3 py-2 sm:px-4 sm:py-2.5 rounded-full font-bold text-xs sm:text-sm bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg transition-all flex-shrink-0 whitespace-nowrap ${
                  watchingAd ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {watchingAd ? (
                  <>
                    <div className="inline-block animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent mr-1" />
                    Loading...
                  </>
                ) : (
                  '📺 Watch'
                )}
              </button>
            </div>
          </div>

          {/* Collapsible Heart Packs */}
          <details className="group">
            <summary className="cursor-pointer list-none p-3 bg-gray-50 rounded-xl font-semibold text-sm text-gray-700 hover:bg-gray-100 transition-colors flex items-center justify-between">
              <span className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" />
                Purchase Heart Packs
              </span>
              <span className="text-xs text-gray-500 group-open:hidden">Tap to view</span>
              <span className="text-xs text-gray-500 hidden group-open:inline">Tap to hide</span>
            </summary>
            
            <div className="space-y-2 mt-2">
              {HEART_PACKS.map((pack, index) => (
                <div 
                  key={pack.id}
                  className={`relative border-2 rounded-xl p-2.5 sm:p-3 transition-all ${
                    pack.popular 
                      ? 'border-green-500 bg-green-50 shadow-md' 
                      : 'border-gray-200 hover:border-pink-300'
                  }`}
                >
                  {pack.popular && (
                    <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                      <div className="bg-green-500 text-white px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
                        <Crown className="w-3 h-3" />
                        Popular
                      </div>
                    </div>
                  )}

                  {pack.badge && !pack.popular && (
                    <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                      <div className="bg-blue-500 text-white px-2 py-0.5 rounded-full text-[10px] font-bold">
                        {pack.badge}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <div className="flex items-center gap-0.5 flex-shrink-0">
                        {Array.from({ length: Math.min(pack.hearts, 3) }).map((_, i) => (
                          <Heart 
                            key={i}
                            className="w-4 h-4 text-pink-500 fill-pink-500" 
                          />
                        ))}
                        {pack.hearts > 3 && (
                          <span className="text-pink-600 font-bold text-xs">
                            +{pack.hearts - 3}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-xs sm:text-sm leading-tight">{pack.name}</h3>
                        <p className="text-gray-600 text-[10px] sm:text-xs leading-tight">
                          {pack.hearts} hearts
                        </p>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div className="text-base sm:text-lg font-bold text-green-600">
                        ₹{pack.price}
                      </div>
                      <button
                        onClick={() => handleHeartPurchase(pack)}
                        disabled={purchasing}
                        className={`mt-1 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-full font-bold text-[10px] sm:text-xs transition-all flex items-center gap-1 whitespace-nowrap ${
                          pack.popular
                            ? 'bg-green-500 hover:bg-green-600 text-white shadow-md'
                            : 'bg-pink-500 hover:bg-pink-600 text-white'
                        } ${
                          purchasing ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                      >
                        {purchasing ? (
                          <>
                            <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent" />
                            <span className="hidden sm:inline">Processing...</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-3 h-3" />
                            Buy
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </details>

          {/* Premium Currency Options - Compact */}
          <div className="mt-3 space-y-2">
            {/* PulsePoint Option */}
            <button
              className="w-full p-2.5 sm:p-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-xl font-semibold transition-all shadow-md hover:shadow-lg flex items-center justify-between"
              onClick={() => {
                toast({
                  title: "Coming Soon!",
                  description: "Heart purchase with PulsePoints soon!",
                  duration: 2000,
                });
              }}
            >
              <span className="flex items-center gap-2">
                <Crown className="w-4 h-4 sm:w-5 sm:h-5" />
                <div className="text-left">
                  <div className="font-bold text-xs sm:text-sm leading-tight">PulsePoint Refill</div>
                  <div className="text-[10px] sm:text-xs text-white/90">5 Hearts + 500 Gems</div>
                </div>
              </span>
              <span className="text-sm sm:text-base font-bold whitespace-nowrap">1 PP</span>
            </button>

            {/* Gem Purchase Option */}
            <button
              className="w-full p-2.5 sm:p-3 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-500 hover:to-amber-600 text-white rounded-xl font-semibold transition-all shadow-md hover:shadow-lg flex items-center justify-between"
              onClick={() => {
                toast({
                  title: "Coming Soon!",
                  description: "Heart purchase with gems soon!",
                  duration: 2000,
                });
              }}
            >
              <span className="flex items-center gap-2">
                <Zap className="w-4 h-4 sm:w-5 sm:h-5" />
                <div className="text-left">
                  <div className="font-bold text-xs sm:text-sm leading-tight">Gem Refill</div>
                  <div className="text-[10px] sm:text-xs text-white/90">5 Hearts instantly</div>
                </div>
              </span>
              <span className="text-sm sm:text-base font-bold whitespace-nowrap">500 💎</span>
            </button>
          </div>

          {/* Alternative Options - Compact */}
          <div className="mt-3 pt-3 border-t border-gray-200 space-y-2">
            <button
              onClick={handleStoreNavigation}
              className="w-full p-2.5 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors flex items-center justify-center gap-2 text-blue-600 text-xs sm:text-sm font-medium"
            >
              <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Visit Store
            </button>
            
            <button
              onClick={onClose}
              className="w-full p-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-600 text-xs sm:text-sm font-medium"
            >
              Wait for Regeneration (Free)
            </button>
          </div>

          {/* Heart Regeneration Info - Compact */}
          <div className="mt-3 p-2.5 sm:p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-1.5 mb-1">
              <Heart className="w-3.5 h-3.5 text-gray-500" />
              <span className="text-xs sm:text-sm font-semibold text-gray-700">
                ℹ️ Heart Info
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-gray-600 leading-relaxed">
              • Regenerate after 24 hours (max 5)<br/>
              • Lost on wrong answers<br/>
              • Purchase for instant refill
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeartShop;
