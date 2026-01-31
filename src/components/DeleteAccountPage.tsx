import React, { useState } from 'react';
import { ArrowLeft, Trash2, AlertTriangle, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DeleteAccountModal } from '@/components/DeleteAccountModal';

interface DeleteAccountPageProps {
  onBack: () => void;
  onAccountDeleted: () => void;
}

export const DeleteAccountPage: React.FC<DeleteAccountPageProps> = ({
  onBack,
  onAccountDeleted
}) => {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-50 p-4">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="flex items-center space-x-4 mb-8">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="p-2"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-red-100 rounded-full">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Delete My Account</h1>
            </div>
          </div>

          {/* Main Content */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
            {/* Warning Section */}
            <div className="mb-8">
              <div className="flex items-start space-x-4 p-6 bg-red-50 border border-red-200 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
                <div>
                  <h2 className="text-lg font-semibold text-red-900 mb-2">
                    Permanent Account Deletion
                  </h2>
                  <p className="text-red-800">
                    This action will permanently delete your E-pulsepoints account and cannot be undone.
                    All your data will be completely removed from our systems.
                  </p>
                </div>
              </div>
            </div>

            {/* What Will Be Deleted */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">What will be deleted:</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span className="text-gray-700">Your profile and account information</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span className="text-gray-700">All XP, streaks, and rankings</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span className="text-gray-700">Gems, hearts, and pulsepoints</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span className="text-gray-700">Learning progress and completed lessons</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span className="text-gray-700">Purchase history and receipts</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span className="text-gray-700">Achievements and badges</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span className="text-gray-700">App preferences and settings</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span className="text-gray-700">All analytics and usage data</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Privacy Information */}
            <div className="mb-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start space-x-4">
                <Shield className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-lg font-semibold text-blue-900 mb-2">
                    Privacy & Data Protection
                  </h3>
                  <p className="text-blue-800 mb-3">
                    We respect your privacy and your right to control your data. This deletion process:
                  </p>
                  <ul className="space-y-2 text-blue-800">
                    <li>• Complies with GDPR and other privacy regulations</li>
                    <li>• Permanently removes all personal data from our servers</li>
                    <li>• Cannot be reversed once completed</li>
                    <li>• Takes effect immediately upon confirmation</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Alternative Options */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Before you delete your account, consider these alternatives:
              </h3>
              <div className="space-y-3 text-gray-700">
                <div className="flex items-start space-x-3">
                  <span className="font-medium">•</span>
                  <span>Taking a break: You can simply log out and return anytime</span>
                </div>
                <div className="flex items-start space-x-3">
                  <span className="font-medium">•</span>
                  <span>Adjusting notifications: Turn off reminders in Settings</span>
                </div>
                <div className="flex items-start space-x-3">
                  <span className="font-medium">•</span>
                  <span>Contacting support: We're here to help with any issues</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4">
              <Button
                variant="outline"
                onClick={onBack}
                className="flex-1"
              >
                Cancel & Go Back
              </Button>
              <Button
                variant="destructive"
                onClick={() => setShowModal(true)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Continue with Deletion
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Deletion Modal */}
      <DeleteAccountModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={onAccountDeleted}
      />
    </>
  );
};