import React from 'react';
import { motion } from 'framer-motion';

interface MascotBubbleProps {
  message: string;
  type?: 'hint' | 'encourage' | 'warning' | 'thinking' | 'happy' | 'teaching' | 'lost' | 'reward' | 'heart' | 'heartThinking';
  position?: 'left' | 'right';
  className?: string;
  imageUrl?: string;
  onImageZoom?: () => void;
}

/**
 * MascotBubble - Reusable component for Dr. Pulse messages
 * Displays a speech bubble with mascot image from public/images/mascot/
 * Used for intro tips, hints, and feedback messages
 */
export const MascotBubble: React.FC<MascotBubbleProps> = ({
  message,
  type = 'happy',
  position = 'left',
  className = '',
  imageUrl,
  onImageZoom,
}) => {
  // Map type to mascot image filename with variety - using all available mascots
  const mascotImages: Record<string, string> = {
    hint: '/images/mascots/Dr. pulse_thinking.png',
    encourage: '/images/mascots/Dr. pulse_won.png',
    warning: '/images/mascots/Dr. pulse_thinking.png',
    thinking: '/images/mascots/Dr. pulse_thinking.png',
    happy: '/images/mascots/heart_mascot.png',
    teaching: '/images/mascots/Dr. Pulse_teaching.png',
    lost: '/images/mascots/Dr. pulse_thinking.png',
    reward: '/images/mascots/Dr. pulse_won.png',
    heart: '/images/mascots/heart-mascot-celebrating.png',
    heartThinking: '/images/mascots/heart-mascot-thinking.png',
  };

  const mascotSrc = mascotImages[type] || mascotImages.happy;

  // Background colors by type
  const bgColors: Record<string, string> = {
    hint: 'bg-blue-50 border-blue-200',
    encourage: 'bg-green-50 border-green-200',
    warning: 'bg-yellow-50 border-yellow-200',
    thinking: 'bg-purple-50 border-purple-200',
    happy: 'bg-indigo-50 border-indigo-200',
    teaching: 'bg-cyan-50 border-cyan-200',
    lost: 'bg-orange-50 border-orange-200',
    reward: 'bg-pink-50 border-pink-200',
    heart: 'bg-red-50 border-red-200',
    heartThinking: 'bg-rose-50 border-rose-200',
  };

  const bgClass = bgColors[type] || bgColors.happy;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={`flex items-start gap-2 sm:gap-3 w-full ${position === 'right' ? 'flex-row-reverse' : 'flex-row'} ${className}`}
    >
      {/* Mascot Image - 30% width */}
      <motion.div
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
        className="flex-shrink-0 w-[30%] flex items-center justify-center"
      >
        <img
          src={mascotSrc}
          alt={`Heart Mascot ${type}`}
          className="w-full h-auto max-w-[140px] object-contain"
          onError={(e) => {
            // Fallback to a generic mascot if image doesn't exist
            (e.target as HTMLImageElement).src = '/images/mascots/heart_mascot.png';
          }}
        />
      </motion.div>

      {/* Speech Bubble - 70% width */}
      <div className="relative w-[70%] flex-shrink-0">
        {/* Bubble tail */}
        <div
          className={`absolute top-3 ${
            position === 'right' ? 'right-0 translate-x-2' : 'left-0 -translate-x-4'
          }`}
        >
          <div
            className={`w-0 h-0 border-t-[10px] border-b-[10px] ${
              position === 'right'
                ? 'border-l-[14px] border-l-current'
                : 'border-r-[14px] border-r-current'
            } border-t-transparent border-b-transparent ${
              type === 'hint'
                ? 'text-blue-200'
                : type === 'encourage'
                ? 'text-green-200'
                : type === 'warning'
                ? 'text-yellow-200'
                : type === 'thinking'
                ? 'text-purple-200'
                : type === 'teaching'
                ? 'text-cyan-200'
                : type === 'lost'
                ? 'text-orange-200'
                : type === 'reward' || type === 'heart' || type === 'heartThinking'
                ? 'text-pink-200'
                : 'text-indigo-200'
            }`}
          />
        </div>

        {/* Bubble content */}
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 150 }}
          className={`rounded-xl border ${bgClass} p-3 md:p-4 shadow-sm`}
        >
          <p className="text-xs sm:text-sm md:text-base text-gray-800 leading-relaxed font-medium" style={{ fontFamily: '"DM Sans", "Nunito", "Poppins", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
            {message}
          </p>
          
          {/* Image with red arrow and zoom - entire image clickable */}
          {imageUrl && (
            <div className="mt-3 relative">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 }}
                className="relative cursor-pointer"
                onClick={onImageZoom}
              >
                {/* Red arrow pointing to image - reduced size */}
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 5V19M12 19L5 12M12 19L19 12" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                
                <img
                  src={imageUrl}
                  alt="Reference"
                  className="w-full rounded-lg border-3 border-red-500 hover:border-red-600 transition-all shadow-lg hover:shadow-2xl"
                  style={{ maxHeight: '400px', objectFit: 'contain' }}
                />
                
                {/* Zoom button with + icon - reduced size */}
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="absolute bottom-2 right-2 bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-full w-8 h-8 flex items-center justify-center shadow-lg border border-white pointer-events-none"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"/>
                    <path d="m21 21-4.35-4.35"/>
                    <line x1="11" y1="8" x2="11" y2="14"/>
                    <line x1="8" y1="11" x2="14" y2="11"/>
                  </svg>
                </motion.div>
              </motion.div>
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default MascotBubble;
