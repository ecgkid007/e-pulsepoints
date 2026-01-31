/**
 * Category Badge Display Component
 * 
 * Displays a category badge on a post
 */

import React from 'react';
import { PostCategory, getCategoryById } from '@/types/postCategories';
import { Badge } from '@/components/ui/badge';

interface CategoryBadgeDisplayProps {
  category: PostCategory | string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function CategoryBadgeDisplay({ 
  category, 
  size = 'md',
  className = '' 
}: CategoryBadgeDisplayProps) {
  const categoryData = getCategoryById(category as PostCategory);
  
  if (!categoryData) return null;
  
  const Icon = categoryData.icon;
  
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5',
    lg: 'px-3 py-1.5 text-sm gap-2'
  };
  
  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4'
  };
  
  return (
    <Badge
      className={`
        ${categoryData.bgColor} 
        ${categoryData.textColor} 
        ${categoryData.borderColor}
        border-2 rounded-full font-semibold
        flex items-center ${sizeClasses[size]}
        hover:scale-105 transition-transform cursor-default
        ${className}
      `}
    >
      <Icon className={iconSizes[size]} />
      {categoryData.label}
    </Badge>
  );
}
