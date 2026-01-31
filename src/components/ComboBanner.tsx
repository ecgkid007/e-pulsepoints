/**
 * Combo Offer Promotion Banner
 * Reusable component for promoting combo offers throughout the app
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, Star, Zap, X, ChevronRight, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { comboOfferService } from '@/services/comboOfferService';
import { ComboOffer } from '@/types/comboOffer';

interface ComboBannerProps {
  variant?: 'hero' | 'compact' | 'floating' | 'inline';
  onClose?: () => void;
  onShopClick?: () => void;
  maxOffers?: number;
  autoRotate?: boolean;
  className?: string;
}

export const ComboBanner: React.FC<ComboBannerProps> = ({
  variant = 'compact',
  onClose,
  onShopClick,
  maxOffers = 1,
  autoRotate = false,
  className
}) => {
  const [offers, setOffers] = useState<ComboOffer[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOffers();
  }, []);

  useEffect(() => {
    if (autoRotate && offers.length > 1) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % offers.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [autoRotate, offers.length]);

  const loadOffers = async () => {
    try {
      const featuredOffers = await comboOfferService.getFeaturedOffers();
      setOffers(featuredOffers.slice(0, maxOffers));
    } catch (error) {
      console.error('Failed to load combo offers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClick = () => {
    if (onShopClick) {
      onShopClick();
    } else {
      // Default: navigate to shop combos tab
      window.location.hash = '#shop-combos';
    }
  };

  if (loading || offers.length === 0) return null;

  const currentOffer = offers[currentIndex];

  // Hero Banner - Full width promotional section
  if (variant === 'hero') {
    return (
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          'relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 via-red-500 to-pink-600 p-8 shadow-2xl',
          className
        )}
      >
        {/* Animated background particles */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                y: [0, -100, 0],
                x: [0, Math.random() * 50 - 25, 0],
                opacity: [0.3, 1, 0.3],
              }}
              transition={{
                duration: 3 + i * 0.2,
                repeat: Infinity,
                delay: i * 0.1,
              }}
              className="absolute w-2 h-2 bg-white rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
            />
          ))}
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1 text-white">
            <div className="flex items-center gap-2 mb-3">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Gift className="w-10 h-10" />
              </motion.div>
              <span className="bg-yellow-400 text-orange-900 px-3 py-1 rounded-full text-sm font-black uppercase">
                Save {currentOffer.savingsPercent}%
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black mb-3 drop-shadow-lg">
              {currentOffer.name}
            </h2>
            <p className="text-xl text-white/90 mb-4 max-w-2xl">
              {currentOffer.description}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-lg">
              <div className="flex items-center gap-2">
                <Star className="w-6 h-6 text-yellow-400" />
                <span className="font-bold">{currentOffer.digitalProductName}</span>
              </div>
              {currentOffer.bonusGems && (
                <div className="flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-blue-300" />
                  <span className="font-bold">+{currentOffer.bonusGems} Gems</span>
                </div>
              )}
              {currentOffer.bonusPulsePoints && (
                <div className="flex items-center gap-2">
                  <Zap className="w-6 h-6 text-yellow-300" />
                  <span className="font-bold">+{currentOffer.bonusPulsePoints} PP</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col items-end gap-4">
            <div className="text-right">
              <p className="text-white/70 text-lg line-through">₹{currentOffer.originalPrice}</p>
              <p className="text-6xl font-black text-white drop-shadow-lg">₹{currentOffer.comboPrice}</p>
              <p className="text-white/90 text-sm uppercase tracking-wide">Limited Time</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleClick}
              className="bg-white text-orange-600 px-8 py-4 rounded-full font-black text-xl shadow-xl flex items-center gap-2 hover:bg-yellow-100 transition-colors"
            >
              <span>Get This Deal</span>
              <ChevronRight className="w-6 h-6" />
            </motion.button>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/70 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        )}
      </motion.div>
    );
  }

  // Compact Banner - Small promotional strip
  if (variant === 'compact') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={handleClick}
        className={cn(
          'relative overflow-hidden rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 p-4 shadow-lg cursor-pointer hover:shadow-xl transition-shadow',
          className
        )}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="bg-white/20 p-2 rounded-xl flex-shrink-0"
            >
              <Gift className="w-6 h-6 text-white" />
            </motion.div>
            <div className="flex-1 min-w-0 text-white">
              <p className="font-black text-lg truncate">{currentOffer.name}</p>
              <p className="text-sm text-white/90 truncate">Save {currentOffer.savingsPercent}% • ₹{currentOffer.comboPrice} only</p>
            </div>
          </div>
          <motion.div
            whileHover={{ x: 5 }}
            className="flex-shrink-0 bg-white text-orange-600 px-4 py-2 rounded-full font-bold text-sm flex items-center gap-1"
          >
            <span>Shop</span>
            <ChevronRight className="w-4 h-4" />
          </motion.div>
        </div>

        {onClose && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="absolute top-2 right-2 text-white/70 hover:text-white p-1"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </motion.div>
    );
  }

  // Floating Banner - Fixed position promotional bubble
  if (variant === 'floating') {
    return (
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0, opacity: 0 }}
        className={cn(
          'fixed bottom-6 right-6 z-50 max-w-sm',
          className
        )}
      >
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 via-red-500 to-pink-600 p-5 shadow-2xl"
        >
          {/* Glow effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/20 to-transparent blur-xl" />

          <div className="relative z-10">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="bg-yellow-400 text-orange-900 p-2 rounded-full">
                  <Gift className="w-5 h-5" />
                </div>
                <span className="bg-yellow-400 text-orange-900 px-2 py-1 rounded-full text-xs font-black">
                  SAVE {currentOffer.savingsPercent}%
                </span>
              </div>
              {onClose && (
                <button
                  onClick={onClose}
                  className="text-white/70 hover:text-white p-1 -mt-1 -mr-1"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            <h4 className="text-white font-black text-lg mb-2">{currentOffer.name}</h4>
            <p className="text-white/90 text-sm mb-4 line-clamp-2">{currentOffer.description}</p>

            <div className="flex items-end justify-between mb-4">
              <div>
                <p className="text-white/70 text-sm line-through">₹{currentOffer.originalPrice}</p>
                <p className="text-white font-black text-3xl">₹{currentOffer.comboPrice}</p>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleClick}
              className="w-full bg-white text-orange-600 py-3 rounded-full font-black text-sm shadow-lg hover:bg-yellow-100 transition-colors flex items-center justify-center gap-2"
            >
              <span>Shop Combo Deals</span>
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  // Inline Banner - Content-integrated promotion
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={handleClick}
      className={cn(
        'relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-400 via-red-400 to-pink-500 p-6 shadow-lg cursor-pointer hover:shadow-xl transition-shadow',
        className
      )}
    >
      <div className="relative z-10 flex items-center gap-4">
        <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
          <Gift className="w-8 h-8 text-white" />
        </div>
        <div className="flex-1 text-white">
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-yellow-400 text-orange-900 px-2 py-0.5 rounded-full text-xs font-black">
              SAVE {currentOffer.savingsPercent}%
            </span>
            <span className="text-sm font-bold">Special Offer</span>
          </div>
          <p className="font-black text-xl mb-1">{currentOffer.name}</p>
          <p className="text-sm text-white/90">{currentOffer.description}</p>
        </div>
        <div className="text-right text-white">
          <p className="text-sm line-through opacity-70">₹{currentOffer.originalPrice}</p>
          <p className="text-3xl font-black">₹{currentOffer.comboPrice}</p>
        </div>
      </div>

      {onClose && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="absolute top-3 right-3 text-white/70 hover:text-white p-1"
        >
          <X className="w-5 h-5" />
        </button>
      )}
    </motion.div>
  );
};

export default ComboBanner;
