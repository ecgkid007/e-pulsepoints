import { useState } from 'react';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '@/firebase';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Shield, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminSetup() {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);

  const checkAdminStatus = async () => {
    if (!user) {
      toast.error('Please log in first');
      return;
    }

    setChecking(true);
    try {
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        const userData = userSnap.data();
        setIsAdmin(userData.isAdmin === true);
        
        if (userData.isAdmin === true) {
          toast.success('✅ Admin status confirmed!');
        } else {
          toast.warning('⚠️ Admin status not set');
        }
      } else {
        toast.error('User document not found');
        setIsAdmin(false);
      }
    } catch (error) {
      console.error('Error checking admin status:', error);
      toast.error('Failed to check admin status');
    } finally {
      setChecking(false);
    }
  };

  const setAdminStatus = async () => {
    if (!user) {
      toast.error('Please log in first');
      return;
    }

    setLoading(true);
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        isAdmin: true
      });
      
      setIsAdmin(true);
      toast.success('✅ Admin status set successfully!');
      toast.info('🔄 Please refresh the page for changes to take effect');
      
    } catch (error: any) {
      console.error('Error setting admin status:', error);
      
      if (error.code === 'permission-denied') {
        toast.error('❌ Permission denied. Please add isAdmin: true manually in Firebase Console');
        toast.info('Go to Firestore → users → your UID → Add field: isAdmin = true');
      } else {
        toast.error('Failed to set admin status: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="container max-w-2xl mx-auto p-6">
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-700">Authentication Required</CardTitle>
            <CardDescription>Please log in to access admin setup</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-2xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2">
          <Shield className="h-8 w-8 text-purple-600" />
          <h1 className="text-3xl font-bold">Admin Setup</h1>
        </div>
        <p className="text-gray-600">Configure admin permissions for your account</p>
      </div>

      {/* Current User Info */}
      <Card>
        <CardHeader>
          <CardTitle>Current User</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Email:</span>
            <span className="font-mono text-sm">{user.email}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-600">UID:</span>
            <span className="font-mono text-xs text-gray-500">{user.uid}</span>
          </div>
        </CardContent>
      </Card>

      {/* Admin Status Check */}
      <Card className={isAdmin === true ? 'border-green-200 bg-green-50' : isAdmin === false ? 'border-yellow-200 bg-yellow-50' : ''}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {isAdmin === true ? (
              <>
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="text-green-700">Admin Status: Active</span>
              </>
            ) : isAdmin === false ? (
              <>
                <XCircle className="h-5 w-5 text-yellow-600" />
                <span className="text-yellow-700">Admin Status: Not Set</span>
              </>
            ) : (
              <span>Admin Status: Unknown</span>
            )}
          </CardTitle>
          <CardDescription>
            {isAdmin === true 
              ? 'You have admin permissions and can upload quizzes'
              : 'Admin permissions required to upload quizzes'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={checkAdminStatus} 
            disabled={checking}
            variant="outline"
            className="w-full"
          >
            {checking ? 'Checking...' : 'Check Admin Status'}
          </Button>

          {isAdmin === false && (
            <Button 
              onClick={setAdminStatus} 
              disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-700"
            >
              {loading ? 'Setting Admin...' : 'Set as Admin'}
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Manual Instructions */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-blue-700">Manual Setup (If Automatic Fails)</CardTitle>
          <CardDescription>Follow these steps to set admin status manually</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <ol className="list-decimal list-inside space-y-2">
            <li>Go to <a href="https://console.firebase.google.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">Firebase Console</a></li>
            <li>Select project: <span className="font-mono font-semibold">ecgkid-pulsepoint</span></li>
            <li>Navigate to: <span className="font-semibold">Firestore Database</span></li>
            <li>Find collection: <span className="font-mono">users</span></li>
            <li>Find document with UID: <span className="font-mono text-xs">{user.uid}</span></li>
            <li>Add field: <span className="font-mono">isAdmin</span> = <span className="font-mono text-green-600">true</span> (boolean)</li>
            <li>Click <span className="font-semibold">Update</span></li>
            <li>Refresh this page</li>
          </ol>
        </CardContent>
      </Card>

      {/* Next Steps */}
      {isAdmin === true && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-700">✅ Ready to Upload!</CardTitle>
            <CardDescription>You can now upload quizzes</CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => window.location.href = '/admin/quiz-bulk-upload'}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              Go to Bulk Quiz Upload
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
