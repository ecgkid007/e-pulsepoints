// Protected Route for Admin Access Only
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldAlert, ArrowLeft, Loader2 } from 'lucide-react';
import { auth } from '@/firebase';
import { announcementService } from '@/services/announcementService';
import { Button } from '@/components/ui/button';

interface ProtectedAdminRouteProps {
  children: React.ReactNode;
}

export const ProtectedAdminRoute: React.FC<ProtectedAdminRouteProps> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userEmail, setUserEmail] = useState<string>('');

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      console.log('🔐 ProtectedAdminRoute: Auth state changed:', { 
        user: user?.email, 
        uid: user?.uid 
      });
      
      if (!user) {
        setLoading(false);
        return;
      }

      const isAdminUser = announcementService.isAdminUser(user.uid, user.email || undefined);
      console.log('🔐 ProtectedAdminRoute: Admin check result:', { 
        email: user.email, 
        uid: user.uid, 
        isAdmin: isAdminUser 
      });
      
      setUserEmail(user.email || '');
      setIsAdmin(isAdminUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Verifying admin access...</p>
        </motion.div>
      </div>
    );
  }

  // Check if user is logged in
  if (!auth.currentUser) {
    console.log('🔐 ProtectedAdminRoute: No user logged in, redirecting to home');
    return <Navigate to="/" replace />;
  }

  if (!isAdmin) {
    console.log('🔐 ProtectedAdminRoute: User is not admin, showing access denied');
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 text-center"
        >
          <motion.div
            initial={{ rotate: -10 }}
            animate={{ rotate: 0 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="inline-block p-4 bg-red-100 rounded-full mb-6"
          >
            <ShieldAlert className="w-16 h-16 text-red-600" />
          </motion.div>

          <h1 className="text-3xl font-bold text-gray-900 mb-3">Access Denied</h1>
          <p className="text-gray-600 mb-8">
            You don't have permission to access the admin panel. This area is restricted to administrators only.
          </p>

          <Button
            onClick={() => window.history.back()}
            size="lg"
            className="w-full gap-2"
          >
            <ArrowLeft className="w-5 h-5" />
            Go Back
          </Button>

          <div className="mt-6 text-sm text-gray-500">
            <p>User: {userEmail}</p>
            <p className="mt-1">If you believe this is an error, contact support.</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return <>{children}</>;
};
