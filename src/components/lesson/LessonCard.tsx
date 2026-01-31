import React from 'react';
import { motion } from 'framer-motion';

interface LessonCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'success' | 'error' | 'info';
}

/**
 * LessonCard - White rounded card with soft shadow
 * Wrapper for lesson content with consistent styling
 * Supports different variants for feedback states
 */
export const LessonCard: React.FC<LessonCardProps> = ({
  children,
  className = '',
  variant = 'default',
}) => {
  // Variant-specific classes
  const variantClasses = {
    default: 'bg-white border-white/5',
    success: 'bg-green-50 border-green-200',
    error: 'bg-red-50 border-red-200',
    info: 'bg-blue-50 border-blue-200',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={`
        rounded-3xl shadow-xl backdrop-blur-sm border
        ${variantClasses[variant]}
        p-6 md:p-8
        ${className}
      `}
    >
      {children}
    </motion.div>
  );
};

export default LessonCard;
