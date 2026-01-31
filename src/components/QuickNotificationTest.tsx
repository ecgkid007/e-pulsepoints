/**
 * Quick Notification Test Component
 * Add this to test notifications without building Android app
 */

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';
import { Bell, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { pushNotificationService } from '@/services/pushNotificationService';
import { auth } from '@/firebase';

export const QuickNotificationTest: React.FC = () => {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<string[]>([]);

  const addResult = (message: string) => {
    setResults(prev => [...prev, message]);
  };

  const testNotifications = async () => {
    setTesting(true);
    setResults([]);

    try {
      // Test 1: Platform check
      const platform = Capacitor.getPlatform();
      addResult(`✅ Platform: ${platform}`);

      // Test 2: Auth check
      if (!auth.currentUser) {
        addResult('❌ Not authenticated - please sign in first');
        toast({
          title: 'Authentication Required',
          description: 'Please sign in to test notifications',
          variant: 'destructive'
        });
        setTesting(false);
        return;
      }
      addResult(`✅ Authenticated as: ${auth.currentUser.email}`);

      // Test 3: Initialize service
      addResult('🔄 Initializing notification service...');
      const initialized = await pushNotificationService.initialize();
      
      if (initialized) {
        addResult('✅ Notification service initialized');
      } else {
        addResult('⚠️ Service initialized with warnings');
      }

      // Test 4: Send test notification
      if (Capacitor.isNativePlatform()) {
        addResult('🔄 Sending test notification...');
        
        const sent = await pushNotificationService.sendNotification({
          userId: auth.currentUser.uid,
          type: 'system',
          title: '🧪 Test Notification',
          body: 'If you see this, notifications are working!',
          priority: 'high'
        });

        if (sent) {
          addResult('✅ Test notification sent successfully');
          toast({
            title: '✅ Success!',
            description: 'Check your notification tray',
            duration: 5000
          });
        } else {
          addResult('⚠️ Notification blocked (rate limit or preferences)');
          toast({
            title: '⚠️ Rate Limited',
            description: 'Max 5 notifications per day',
            variant: 'default'
          });
        }
      } else {
        addResult('ℹ️ Web platform - showing toast instead');
        toast({
          title: '🧪 Test Notification',
          description: 'This is how notifications appear on web',
          duration: 5000
        });
      }

      // Test 5: Local notification (mobile only)
      if (Capacitor.isNativePlatform()) {
        const { LocalNotifications } = await import('@capacitor/local-notifications');
        
        try {
          await LocalNotifications.schedule({
            notifications: [{
              id: 99999,
              title: '🧪 Local Test',
              body: 'This is a local notification test',
              schedule: { at: new Date(Date.now() + 3000) },
              sound: 'default'
            }]
          });
          addResult('✅ Local notification scheduled (appears in 3s)');
        } catch (error) {
          addResult('❌ Local notification failed');
        }
      }

      addResult('✅ All tests complete!');

    } catch (error: any) {
      addResult(`❌ Error: ${error.message}`);
      toast({
        title: 'Test Failed',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setTesting(false);
    }
  };

  const clearResults = () => {
    setResults([]);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="w-5 h-5" />
          Notification Test
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Button 
            onClick={testNotifications} 
            disabled={testing}
            className="flex-1"
          >
            {testing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Testing...
              </>
            ) : (
              <>
                <Bell className="w-4 h-4 mr-2" />
                Test Notifications
              </>
            )}
          </Button>
          <Button 
            onClick={clearResults} 
            variant="outline"
            disabled={testing || results.length === 0}
          >
            Clear
          </Button>
        </div>

        {results.length > 0 && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-2 max-h-96 overflow-y-auto">
            <h3 className="font-semibold text-sm text-gray-700 mb-2">Test Results:</h3>
            {results.map((result, index) => (
              <div 
                key={index}
                className="flex items-start gap-2 text-sm font-mono"
              >
                {result.startsWith('✅') && <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />}
                {result.startsWith('❌') && <XCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />}
                {result.startsWith('⚠️') && <Bell className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />}
                {result.startsWith('🔄') && <Loader2 className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0 animate-spin" />}
                <span className="flex-1">{result}</span>
              </div>
            ))}
          </div>
        )}

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm">
          <h4 className="font-semibold text-blue-900 mb-2">Platform Info:</h4>
          <ul className="space-y-1 text-blue-800">
            <li>• Platform: {Capacitor.getPlatform()}</li>
            <li>• Native: {Capacitor.isNativePlatform() ? 'Yes' : 'No'}</li>
            <li>• User: {auth.currentUser?.email || 'Not signed in'}</li>
          </ul>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm">
          <h4 className="font-semibold text-amber-900 mb-2">⚠️ Note:</h4>
          <ul className="space-y-1 text-amber-800">
            <li>• Notifications limited to 5 per day per user</li>
            <li>• Requires authentication to send via Cloud Functions</li>
            <li>• On web, notifications appear as toasts</li>
            <li>• On mobile, check notification tray and settings</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default QuickNotificationTest;
