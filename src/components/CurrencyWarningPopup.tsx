import React from 'react';
import { X, ShoppingBag, ListTodo, Sparkles } from 'lucide-react';

export type CurrencyType = 'hearts' | 'gems' | 'pulsepoints';

export interface CurrencyWarningPopupProps {
  isOpen: boolean;
  onClose: () => void;
  currencyType: CurrencyType;
  required: number;
  current: number;
  context: string; // e.g., "Premium Exam", "Digital Product", "Algorithm Module"
  onNavigateToShop?: () => void;
  onNavigateToDailyTasks?: () => void;
}

const CURRENCY_CONFIG = {
  hearts: {
    emoji: '❤️',
    name: 'Hearts',
    color: 'text-red-500',
    bgGradient: 'from-red-50 to-pink-50',
    iconBg: 'bg-red-100',
    buttonColor: 'bg-red-500 hover:bg-red-600',
    earnMessage: 'Hearts regenerate daily at midnight or complete daily tasks',
    shopMessage: 'Purchase hearts from the shop',
  },
  gems: {
    emoji: '💎',
    name: 'Gems',
    color: 'text-blue-500',
    bgGradient: 'from-blue-50 to-cyan-50',
    iconBg: 'bg-blue-100',
    buttonColor: 'bg-blue-500 hover:bg-blue-600',
    earnMessage: 'Complete lessons, daily tasks, or achievements',
    shopMessage: 'Purchase gems from the shop',
  },
  pulsepoints: {
    emoji: '⚡',
    name: 'PulsePoints',
    color: 'text-yellow-500',
    bgGradient: 'from-yellow-50 to-orange-50',
    iconBg: 'bg-yellow-100',
    buttonColor: 'bg-yellow-500 hover:bg-yellow-600',
    earnMessage: 'Complete achievements or special challenges',
    shopMessage: 'Purchase PulsePoints from the shop',
  },
};

export const CurrencyWarningPopup: React.FC<CurrencyWarningPopupProps> = ({
  isOpen,
  onClose,
  currencyType,
  required,
  current,
  context,
  onNavigateToShop,
  onNavigateToDailyTasks,
}) => {
  if (!isOpen) return null;

  const config = CURRENCY_CONFIG[currencyType];

  const handleShopClick = () => {
    onClose();
    if (onNavigateToShop) {
      onNavigateToShop();
    }
  };

  const handleDailyTasksClick = () => {
    onClose();
    if (onNavigateToDailyTasks) {
      onNavigateToDailyTasks();
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 animate-fadeIn"
        onClick={onClose}
      />

      {/* Popup */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="pointer-events-auto w-full max-w-md bg-white rounded-2xl shadow-2xl animate-scaleIn"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header with gradient background */}
          <div className={`relative bg-gradient-to-br ${config.bgGradient} px-6 py-8 rounded-t-2xl`}>
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-white/80 hover:bg-white transition-colors shadow-sm"
              aria-label="Close"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>

            {/* Icon */}
            <div className={`${config.iconBg} w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg`}>
              <span className="text-4xl">{config.emoji}</span>
            </div>

            {/* Title */}
            <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">
              Not Enough {config.name}
            </h2>

            {/* Context */}
            <p className="text-sm text-gray-600 text-center">
              {context}
            </p>
          </div>

          {/* Content */}
          <div className="px-6 py-6 space-y-6">
            {/* Currency Comparison */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">Required:</span>
                <span className={`text-lg font-bold ${config.color} flex items-center gap-1.5`}>
                  {config.emoji} {required.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">You have:</span>
                <span className={`text-lg font-bold ${current >= required ? 'text-green-600' : 'text-red-600'} flex items-center gap-1.5`}>
                  {config.emoji} {current.toLocaleString()}
                </span>
              </div>
              <div className="pt-2 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-700">Needed:</span>
                  <span className={`text-xl font-bold text-red-600 flex items-center gap-1.5`}>
                    {config.emoji} {Math.max(0, required - current).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              {/* Shop Button */}
              {onNavigateToShop && (
                <button
                  onClick={handleShopClick}
                  className={`w-full ${config.buttonColor} text-white py-3.5 px-4 rounded-xl font-semibold flex items-center justify-center gap-2.5 transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg`}
                >
                  <ShoppingBag className="w-5 h-5" />
                  <span>Buy from Shop</span>
                </button>
              )}

              {/* Daily Tasks Button */}
              {onNavigateToDailyTasks && (
                <button
                  onClick={handleDailyTasksClick}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white py-3.5 px-4 rounded-xl font-semibold flex items-center justify-center gap-2.5 transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg"
                >
                  <ListTodo className="w-5 h-5" />
                  <span>Earn from Daily Tasks</span>
                </button>
              )}
            </div>

            {/* Help Text */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="flex gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <p className="text-sm font-medium text-blue-900">
                    How to get more {config.name}:
                  </p>
                  <ul className="text-sm text-blue-800 space-y-1.5 list-disc list-inside">
                    <li>{config.earnMessage}</li>
                    <li>{config.shopMessage}</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 pb-6">
            <button
              onClick={onClose}
              className="w-full py-3 px-4 rounded-xl font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

// CSS animations (add to your global CSS or Tailwind config)
// @keyframes fadeIn {
//   from { opacity: 0; }
//   to { opacity: 1; }
// }
// 
// @keyframes scaleIn {
//   from { opacity: 0; transform: scale(0.9); }
//   to { opacity: 1; transform: scale(1); }
// }
// 
// .animate-fadeIn {
//   animation: fadeIn 0.2s ease-out;
// }
// 
// .animate-scaleIn {
//   animation: scaleIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
// }

export default CurrencyWarningPopup;
