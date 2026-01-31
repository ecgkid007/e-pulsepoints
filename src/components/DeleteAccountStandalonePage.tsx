import React from 'react';
import { Trash2, Shield, AlertTriangle, CheckCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { toast } from '@/components/ui/use-toast';
import { httpsCallable, getFunctions } from 'firebase/functions';
import { signOut } from 'firebase/auth';
import { auth, app } from '@/firebase';

export const DeleteAccountStandalonePage: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmationText, setConfirmationText] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Check if user is logged in
  React.useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setIsLoggedIn(!!user);
    });
    return unsubscribe;
  }, []);

  const handleDeleteAccount = async () => {
    if (!isLoggedIn) {
      toast({
        title: 'Not Logged In',
        description: 'You must be logged in to delete your account. Please log in through the main app.',
        variant: 'destructive',
      });
      return;
    }

    if (confirmationText !== 'DELETE') {
      toast({
        title: 'Confirmation Required',
        description: 'Please type "DELETE" to confirm account deletion.',
        variant: 'destructive',
      });
      return;
    }

    setIsDeleting(true);

    try {
      // Call Cloud Function to delete account
      const functions = getFunctions(app);
      const deleteUserAccount = httpsCallable(functions, 'deleteUserAccount');
      const result = await deleteUserAccount();
      
      console.log('✅ Account deletion result:', result.data);

      // Sign out user
      await signOut(auth);

      toast({
        title: '✅ Account Deleted',
        description: 'Your account and all data have been permanently deleted.',
        duration: 5000,
      });

      handleAccountDeleted();
    } catch (error: any) {
      console.error('❌ Error deleting account:', error);
      
      toast({
        title: 'Deletion Failed',
        description: error.message || 'Failed to delete account. Please try again.',
        variant: 'destructive',
        duration: 5000,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAccountDeleted = () => {
    // Redirect to homepage or login after successful deletion
    window.location.href = '/';
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        {/* Header */}
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-4xl mx-auto px-4 py-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-red-100 rounded-full">
                <Trash2 className="w-8 h-8 text-red-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Account Deletion</h1>
                <p className="text-gray-600 mt-1">E-pulsepoints ECG Learning App</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto px-4 py-12">
          {/* Introduction */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 mb-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Delete Your E-pulsepoints Account
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                You have the right to request deletion of your personal data. This page allows you to 
                permanently delete your E-pulsepoints account and all associated data.
              </p>
            </div>

            {/* Process Steps */}
            <div className="grid md:grid-cols-3 gap-8 mb-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-blue-600">1</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Review</h3>
                <p className="text-gray-600 text-sm">
                  Read what data will be deleted and understand the process
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-orange-600">2</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Confirm</h3>
                <p className="text-gray-600 text-sm">
                  Type confirmation and click the deletion button
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Complete</h3>
                <p className="text-gray-600 text-sm">
                  Your account and all data are permanently deleted
                </p>
              </div>
            </div>

            {/* What Gets Deleted */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-8">
              <div className="flex items-start space-x-4 mb-4">
                <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-lg font-semibold text-red-900 mb-2">
                    Data That Will Be Permanently Deleted
                  </h3>
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium text-red-900">Account Data:</h4>
                  <ul className="space-y-1 text-red-800 text-sm">
                    <li>• Profile information and settings</li>
                    <li>• Authentication credentials</li>
                    <li>• Email address and preferences</li>
                    <li>• Account creation date and history</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium text-red-900">Learning Data:</h4>
                  <ul className="space-y-1 text-red-800 text-sm">
                    <li>• XP, streaks, and rankings</li>
                    <li>• Gems, hearts, and pulsepoints</li>
                    <li>• Learning progress and completed lessons</li>
                    <li>• Quiz scores and achievements</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium text-red-900">Purchase Data:</h4>
                  <ul className="space-y-1 text-red-800 text-sm">
                    <li>• Purchase history and receipts</li>
                    <li>• In-app purchase records</li>
                    <li>• Digital product downloads</li>
                    <li>• Subscription information</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium text-red-900">Usage Data:</h4>
                  <ul className="space-y-1 text-red-800 text-sm">
                    <li>• App usage analytics</li>
                    <li>• Device and session information</li>
                    <li>• Crash reports and diagnostics</li>
                    <li>• Notification preferences</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Privacy Compliance */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
              <div className="flex items-start space-x-4">
                <Shield className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-lg font-semibold text-blue-900 mb-3">
                    Privacy & Compliance
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4 text-blue-800">
                    <div>
                      <h4 className="font-medium mb-2">Your Rights:</h4>
                      <ul className="space-y-1 text-sm">
                        <li>• Right to erasure (GDPR Article 17)</li>
                        <li>• Complete data portability</li>
                        <li>• No retention of personal data</li>
                        <li>• Immediate processing</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Our Commitment:</h4>
                      <ul className="space-y-1 text-sm">
                        <li>• GDPR and CCPA compliant</li>
                        <li>• Secure deletion process</li>
                        <li>• No backup retention</li>
                        <li>• Transparent process</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Button */}
            <div className="text-center">
              {isLoggedIn ? (
                <Button
                  onClick={() => setShowModal(true)}
                  size="lg"
                  variant="destructive"
                  className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 text-lg"
                >
                  <Trash2 className="w-5 h-5 mr-3" />
                  Delete My Account
                </Button>
              ) : (
                <div className="text-center p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <AlertTriangle className="w-12 h-12 text-yellow-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-yellow-900 mb-2">Authentication Required</h3>
                  <p className="text-yellow-800 mb-4">
                    You must be logged in to delete your account. Please log in through the main app first.
                  </p>
                  <Button
                    onClick={() => window.location.href = '/main'}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Go to Login
                  </Button>
                </div>
              )}
              <p className="text-sm text-gray-500 mt-4">
                This action is permanent and cannot be undone
              </p>
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Need Help?</h3>
            <div className="text-gray-600">
              <p className="mb-2">
                If you have questions about data deletion or need assistance, contact us:
              </p>
              <ul className="space-y-1">
                <li>• Email: support@epulsepoints.com</li>
                <li>• Privacy inquiries: privacy@epulsepoints.com</li>
                <li>• Response time: Within 72 hours</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Standalone Delete Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white rounded-xl shadow-2xl border border-gray-200">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-red-100 rounded-full">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Delete My Account</h2>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Warning */}
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex space-x-3">
                  <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-red-800">
                    <p className="font-semibold mb-2">This action is permanent and cannot be undone.</p>
                    <p>All of your data will be permanently deleted, including your profile, progress, purchases, and preferences.</p>
                  </div>
                </div>
              </div>

              {/* Confirmation Input */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                  Type "DELETE" to confirm:
                </label>
                <input
                  type="text"
                  value={confirmationText}
                  onChange={(e) => setConfirmationText(e.target.value)}
                  placeholder="Type DELETE here"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  disabled={isDeleting}
                />
              </div>

              {/* Actions */}
              <div className="flex space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setShowModal(false)}
                  disabled={isDeleting}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleDeleteAccount}
                  disabled={isDeleting || confirmationText !== 'DELETE'}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                >
                  {isDeleting ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Deleting...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Trash2 className="w-4 h-4" />
                      <span>Delete Permanently</span>
                    </div>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};