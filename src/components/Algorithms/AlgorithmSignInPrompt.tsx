import React from 'react';
import { Lock, User, Heart, Trophy, Activity } from 'lucide-react';

interface AlgorithmSignInPromptProps {
  onSignIn: () => void;
  guestModuleCount: number;
  totalModuleCount: number;
}

const AlgorithmSignInPrompt: React.FC<AlgorithmSignInPromptProps> = ({
  onSignIn,
  guestModuleCount,
  totalModuleCount
}) => {
  return (
    <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200 shadow-lg">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="flex items-center justify-center mb-4">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-3 rounded-full">
            <Lock className="w-6 h-6" />
          </div>
        </div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">
          Sign In to Access All {totalModuleCount} Life-Saving Algorithms
        </h3>
        <p className="text-gray-600">
          Access our complete library of emergency protocols and master critical care algorithms
        </p>
      </div>

      {/* Benefits */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="text-center p-4 bg-white rounded-lg border border-blue-100">
          <Activity className="w-8 h-8 text-blue-600 mx-auto mb-2" />
          <h4 className="font-semibold text-gray-800 mb-1">24 Algorithms</h4>
          <p className="text-sm text-gray-600">Complete emergency protocols</p>
        </div>
        
        <div className="text-center p-4 bg-white rounded-lg border border-purple-100">
          <Heart className="w-8 h-8 text-purple-600 mx-auto mb-2" />
          <h4 className="font-semibold text-gray-800 mb-1">Heart System</h4>
          <p className="text-sm text-gray-600">Gamified learning progress</p>
        </div>
        
        <div className="text-center p-4 bg-white rounded-lg border border-green-100">
          <Trophy className="w-8 h-8 text-green-600 mx-auto mb-2" />
          <h4 className="font-semibold text-gray-800 mb-1">Progress Tracking</h4>
          <p className="text-sm text-gray-600">Save your achievements</p>
        </div>
      </div>

      {/* Sign In Button */}
      <div className="text-center">
        <button
          onClick={onSignIn}
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2 mx-auto"
        >
          <User className="w-5 h-5" />
          Sign In to Continue Learning
        </button>
        
        <p className="text-sm text-gray-500 mt-3">
          Join thousands of healthcare professionals mastering life-saving protocols
        </p>
      </div>
    </div>
  );
};

export default AlgorithmSignInPrompt;