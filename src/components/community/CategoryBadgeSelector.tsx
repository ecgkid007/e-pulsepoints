/**
 * Category Badge Selector Component
 * 
 * Allows users to select a category badge for their post
 */

import React from 'react';
import { motion } from 'framer-motion';
import { POST_CATEGORIES, PostCategory, CategoryBadge } from '@/types/postCategories';
import { Check } from 'lucide-react';

interface CategoryBadgeSelectorProps {
  selectedCategory: PostCategory | null;
  onSelectCategory: (category: PostCategory) => void;
  className?: string;
}

export default function CategoryBadgeSelector({ 
  selectedCategory, 
  onSelectCategory,
  className = '' 
}: CategoryBadgeSelectorProps) {
  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700">Post Category</h3>
        {selectedCategory && (
          <button
            onClick={() => onSelectCategory(null as any)}
            className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
          >
            Clear
          </button>
        )}
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
        {POST_CATEGORIES.map((category) => {
          const Icon = category.icon;
          const isSelected = selectedCategory === category.id;
          
          return (
            <motion.button
              key={category.id}
              onClick={() => onSelectCategory(category.id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`
                relative p-2.5 rounded-lg border-2 transition-all duration-200
                ${isSelected 
                  ? `${category.bgColor} ${category.borderColor} shadow-md` 
                  : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-sm'
                }
              `}
            >
              <div className="flex flex-col items-center gap-1.5">
                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center
                  bg-gradient-to-br ${category.gradient}
                `}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
                
                <span className={`
                  text-xs font-medium text-center
                  ${isSelected ? category.textColor : 'text-gray-600'}
                `}>
                  {category.label}
                </span>
              </div>
              
              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center shadow-lg"
                >
                  <Check className="w-3 h-3 text-white" strokeWidth={3} />
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
