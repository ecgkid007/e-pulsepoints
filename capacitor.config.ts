import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ecgkid.pulsepoints',
  appName: 'E-Pulsepoints',
  webDir: 'dist', // Corrected for Vite build output
  server: {
    androidScheme: 'https',
  },
  plugins: {
    AdMob: {
      appId: 'ca-app-pub-8771007845211506~7713916948', // ✅ PRODUCTION APP ID
      testingDevices: [], // ✅ No test devices in production
      initializeForTesting: false // ✅ Production mode - real ads
    },
    FirebaseAuthentication: {
      skipNativeAuth: false,
      providers: ['google.com']
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert']
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_icon_config_sample',
      iconColor: '#3B82F6',
      sound: 'default'
    },
    SplashScreen: {
      launchShowDuration: 0
    }
  }
};

export default config;
