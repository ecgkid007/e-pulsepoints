import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { X, Settings, Shield, Info, Trash2 } from 'lucide-react';
import { DeleteAccountModal } from './DeleteAccountModal';

interface AppSettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

interface AppPreferences {
  animations: boolean;
  dataCollection: boolean;
  crashReporting: boolean;
  autoSync: boolean;
}

const AppSettings: React.FC<AppSettingsProps> = ({ isOpen, onClose }) => {
  const [preferences, setPreferences] = useState<AppPreferences>({
    animations: true,
    dataCollection: true,
    crashReporting: true,
    autoSync: true
  });

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Load preferences from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('e-pulsepoints-app-preferences');
    if (saved) {
      try {
        const parsedPrefs = JSON.parse(saved);
        setPreferences({
          animations: parsedPrefs.animations ?? true,
          dataCollection: parsedPrefs.dataCollection ?? true,
          crashReporting: parsedPrefs.crashReporting ?? true,
          autoSync: parsedPrefs.autoSync ?? true
        });
      } catch (error) {
        console.error('Error loading preferences:', error);
      }
    }
  }, []);

  // Save preferences to localStorage and apply changes
  const savePreferences = (newPrefs: AppPreferences) => {
    setPreferences(newPrefs);
    localStorage.setItem('e-pulsepoints-app-preferences', JSON.stringify(newPrefs));
    
    // Apply animations setting immediately
    if (newPrefs.animations) {
      document.documentElement.style.setProperty('--animation-duration', '0.2s');
      document.body.classList.remove('reduce-motion');
    } else {
      document.documentElement.style.setProperty('--animation-duration', '0s');
      document.body.classList.add('reduce-motion');
    }
  };

  const updatePreference = <K extends keyof AppPreferences>(
    key: K,
    value: AppPreferences[K]
  ) => {
    const newPrefs = { ...preferences, [key]: value };
    savePreferences(newPrefs);
  };

  const clearAppData = () => {
    if (confirm('Are you sure you want to clear all app data? This action cannot be undone.')) {
      localStorage.clear();
      alert('App data cleared. Please restart the app.');
    }
  };

  const handleAccountDeleted = () => {
    // Redirect to homepage after account deletion
    window.location.href = '/';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4">
      <Card className="w-full max-w-sm sm:max-w-md max-h-[95vh] overflow-y-auto bg-white border shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 bg-white">
          <CardTitle className="text-lg sm:text-xl font-bold text-blue-600 flex items-center gap-2">
            <Settings className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="hidden sm:inline">App Settings</span>
            <span className="sm:hidden">Settings</span>
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </CardHeader>
        
        <CardContent className="space-y-4 bg-white p-3 sm:p-6 pt-0">
          {/* Data & Privacy Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-lg font-semibold text-gray-800">
              <Shield className="w-5 h-5 text-green-500" />
              Data & Privacy
            </div>
            
            <div className="ml-7 space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="animations" className="text-sm font-medium">
                  Enable animations
                </Label>
                <Switch
                  id="animations"
                  checked={preferences.animations}
                  onCheckedChange={(checked) => updatePreference('animations', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="data-collection" className="text-sm font-medium">
                  Anonymous usage analytics
                </Label>
                <Switch
                  id="data-collection"
                  checked={preferences.dataCollection}
                  onCheckedChange={(checked) => updatePreference('dataCollection', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="crash-reporting" className="text-sm font-medium">
                  Crash reporting
                </Label>
                <Switch
                  id="crash-reporting"
                  checked={preferences.crashReporting}
                  onCheckedChange={(checked) => updatePreference('crashReporting', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="auto-sync" className="text-sm font-medium">
                  Auto-sync progress
                </Label>
                <Switch
                  id="auto-sync"
                  checked={preferences.autoSync}
                  onCheckedChange={(checked) => updatePreference('autoSync', checked)}
                />
              </div>
            </div>
          </div>

          {/* App Info Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-lg font-semibold text-gray-800">
              <Info className="w-5 h-5 text-gray-500" />
              App Information
            </div>
            
            <div className="ml-7 space-y-2 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Version:</span>
                <span>1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span>Build:</span>
                <span>2025.01.26</span>
              </div>
              <div className="flex justify-between">
                <span>Platform:</span>
                <span>Capacitor</span>
              </div>
            </div>
          </div>

          {/* Data Management */}
          <div className="pt-4 border-t">
            <Button 
              variant="destructive" 
              onClick={clearAppData}
              className="w-full mb-3"
            >
              Clear All App Data
            </Button>
            <p className="text-xs text-gray-500 mb-4 text-center">
              This will reset all settings and clear cached data
            </p>
            
            {/* Delete Account Section */}
            <div className="pt-3 border-t border-red-200">
              <Button 
                variant="destructive"
                onClick={() => setShowDeleteModal(true)}
                className="w-full bg-red-600 hover:bg-red-700 text-white"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete My Account
              </Button>
              <p className="text-xs text-red-600 mt-2 text-center">
                Permanently delete your account and all data
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Button onClick={onClose} className="flex-1 bg-blue-600 hover:bg-blue-700">
              Save Settings
            </Button>
            <Button 
              variant="outline" 
              onClick={() => {
                const defaultPrefs: AppPreferences = {
                  theme: 'system',
                  language: 'en',
                  animations: true,
                  dataCollection: true,
                  crashReporting: true,
                  autoSync: true,
                  offlineMode: false,
                  cacheSize: 'medium'
                };
                savePreferences(defaultPrefs);
              }}
            >
              Reset to Default
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Delete Account Modal */}
      <DeleteAccountModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onSuccess={handleAccountDeleted}
      />
    </div>
  );
};

export default AppSettings;
