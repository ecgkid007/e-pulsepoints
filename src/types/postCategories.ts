/**
 * Post Category Badges
 * 
 * Defines available post categories with icons and colors
 */

import { 
  Stethoscope, 
  FlaskConical, 
  Users, 
  HeartPulse, 
  Brain, 
  BookOpen,
  Award,
  Target,
  Activity,
  Microscope,
  GraduationCap,
  TrendingUp,
  Lightbulb,
  MessageCircle
} from 'lucide-react';

export type PostCategory = 
  | 'medical'
  | 'research'
  | 'social'
  | 'anatomy'
  | 'psychology'
  | 'case-study'
  | 'achievement'
  | 'question'
  | 'study-tips'
  | 'clinical'
  | 'education'
  | 'discussion';

export interface CategoryBadge {
  id: PostCategory;
  label: string;
  icon: React.ComponentType<any>;
  gradient: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
}

export const POST_CATEGORIES: CategoryBadge[] = [
  {
    id: 'medical',
    label: 'Medical',
    icon: Stethoscope,
    gradient: 'from-blue-500 to-blue-600',
    bgColor: 'bg-blue-50',
    textColor: 'text-blue-700',
    borderColor: 'border-blue-300'
  },
  {
    id: 'research',
    label: 'Research',
    icon: FlaskConical,
    gradient: 'from-purple-500 to-purple-600',
    bgColor: 'bg-purple-50',
    textColor: 'text-purple-700',
    borderColor: 'border-purple-300'
  },
  {
    id: 'anatomy',
    label: 'Anatomy',
    icon: HeartPulse,
    gradient: 'from-red-500 to-red-600',
    bgColor: 'bg-red-50',
    textColor: 'text-red-700',
    borderColor: 'border-red-300'
  },
  {
    id: 'psychology',
    label: 'Psychology',
    icon: Brain,
    gradient: 'from-pink-500 to-pink-600',
    bgColor: 'bg-pink-50',
    textColor: 'text-pink-700',
    borderColor: 'border-pink-300'
  },
  {
    id: 'case-study',
    label: 'Case Study',
    icon: Microscope,
    gradient: 'from-indigo-500 to-indigo-600',
    bgColor: 'bg-indigo-50',
    textColor: 'text-indigo-700',
    borderColor: 'border-indigo-300'
  },
  {
    id: 'achievement',
    label: 'Achievement',
    icon: Award,
    gradient: 'from-yellow-500 to-yellow-600',
    bgColor: 'bg-yellow-50',
    textColor: 'text-yellow-700',
    borderColor: 'border-yellow-300'
  },
  {
    id: 'question',
    label: 'Question',
    icon: MessageCircle,
    gradient: 'from-cyan-500 to-cyan-600',
    bgColor: 'bg-cyan-50',
    textColor: 'text-cyan-700',
    borderColor: 'border-cyan-300'
  },
  {
    id: 'study-tips',
    label: 'Study Tips',
    icon: Lightbulb,
    gradient: 'from-orange-500 to-orange-600',
    bgColor: 'bg-orange-50',
    textColor: 'text-orange-700',
    borderColor: 'border-orange-300'
  },
  {
    id: 'clinical',
    label: 'Clinical',
    icon: Activity,
    gradient: 'from-green-500 to-green-600',
    bgColor: 'bg-green-50',
    textColor: 'text-green-700',
    borderColor: 'border-green-300'
  },
  {
    id: 'education',
    label: 'Education',
    icon: GraduationCap,
    gradient: 'from-teal-500 to-teal-600',
    bgColor: 'bg-teal-50',
    textColor: 'text-teal-700',
    borderColor: 'border-teal-300'
  },
  {
    id: 'social',
    label: 'Social',
    icon: Users,
    gradient: 'from-gray-500 to-gray-600',
    bgColor: 'bg-gray-50',
    textColor: 'text-gray-700',
    borderColor: 'border-gray-300'
  },
  {
    id: 'discussion',
    label: 'Discussion',
    icon: MessageCircle,
    gradient: 'from-slate-500 to-slate-600',
    bgColor: 'bg-slate-50',
    textColor: 'text-slate-700',
    borderColor: 'border-slate-300'
  }
];

export const getCategoryById = (id: PostCategory): CategoryBadge | undefined => {
  return POST_CATEGORIES.find(cat => cat.id === id);
};
