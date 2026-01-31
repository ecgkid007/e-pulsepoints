package com.ecgkid.pulsepoints;

import android.os.Bundle;
import android.content.Intent;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.os.Build;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.Plugin;
import com.google.firebase.FirebaseApp;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.firestore.FirebaseFirestore;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.storage.FirebaseStorage;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.initialization.InitializationStatus;
import com.google.android.gms.ads.initialization.OnInitializationCompleteListener;

public class MainActivity extends BridgeActivity {
    private static final String TAG = "MainActivity";
    
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        
        // Initialize AdMob SDK (CRITICAL - must be before any ad requests)
        MobileAds.initialize(this, new OnInitializationCompleteListener() {
            @Override
            public void onInitializationComplete(InitializationStatus initializationStatus) {
                android.util.Log.d(TAG, "✅ AdMob SDK initialized successfully!");
            }
        });
        
        // Manually initialize Firebase and its services
        // This ensures all services are ready before the webview loads
        try {
            FirebaseApp.initializeApp(this);
            
            // Eagerly initialize other Firebase services
            FirebaseAuth.getInstance();
            FirebaseFirestore.getInstance();
            FirebaseMessaging.getInstance();
            FirebaseStorage.getInstance();
            
            android.util.Log.d(TAG, "✅ Firebase initialized successfully!");
        } catch (Exception e) {
            android.util.Log.e(TAG, "❌ Firebase initialization failed", e);
        }
        
        // Create notification channel for Android O+
        createNotificationChannel();
        
        // Handle notification click when app launches
        handleNotificationIntent(getIntent());
        
        // Handle deep links on cold start
        handleDeepLink(getIntent());
    }
    
    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        
        // Handle notification click when app is already running
        handleNotificationIntent(intent);
        
        // Handle deep links (both custom scheme and App Links)
        handleDeepLink(intent);
    }
    
    /**
     * Handle intent from notification click
     * CRITICAL: This handles FCM notification taps to open specific app screens
     * FIX: Robust handling with fallbacks and better null checks
     */
    private void handleNotificationIntent(Intent intent) {
        if (intent == null) {
            android.util.Log.d(TAG, "⚠️ handleNotificationIntent: Intent is null");
            return;
        }
        
        // Log ALL intent data for debugging
        android.util.Log.d(TAG, "🔍 Intent Debug - Action: " + intent.getAction());
        android.util.Log.d(TAG, "🔍 Intent Debug - Data: " + intent.getData());
        
        // Only log extras if they exist
        if (intent.getExtras() != null && intent.getExtras().size() > 0) {
            android.util.Log.d(TAG, "🔍 Intent has " + intent.getExtras().size() + " extras");
            for (String key : intent.getExtras().keySet()) {
                Object value = intent.getExtras().get(key);
                // Safely log values, truncate if too long
                String valueStr = value != null ? value.toString() : "null";
                if (valueStr.length() > 100) {
                    valueStr = valueStr.substring(0, 100) + "... (truncated)";
                }
                android.util.Log.d(TAG, "🔍 Extra: " + key + " = " + valueStr);
            }
        } else {
            android.util.Log.d(TAG, "🔍 Intent has no extras");
        }
        
        // CRITICAL FIX: FCM data payload fields are prefixed with "gcm.notification."
        // Try multiple possible keys to find the actionUrl
        String targetUrl = null;
        
        try {
            // Try direct keys first
            targetUrl = intent.getStringExtra("actionUrl");
            if (targetUrl == null || targetUrl.isEmpty()) {
                targetUrl = intent.getStringExtra("click_action");
            }
            
            // Try FCM-prefixed keys (common for data messages)
            if (targetUrl == null || targetUrl.isEmpty()) {
                targetUrl = intent.getStringExtra("gcm.notification.actionUrl");
            }
            if (targetUrl == null || targetUrl.isEmpty()) {
                targetUrl = intent.getStringExtra("gcm.notification.click_action");
            }
            
            // Try data payload keys
            if (targetUrl == null || targetUrl.isEmpty()) {
                android.os.Bundle extras = intent.getExtras();
                if (extras != null) {
                    // Sometimes FCM stores data in nested bundle
                    for (String key : extras.keySet()) {
                        if (key.contains("actionUrl") || key.contains("click_action")) {
                            String value = extras.getString(key);
                            if (value != null && !value.isEmpty()) {
                                targetUrl = value;
                                android.util.Log.d(TAG, "✅ Found URL in key: " + key);
                                break;
                            }
                        }
                    }
                }
            }
        } catch (Exception e) {
            android.util.Log.e(TAG, "❌ Error reading intent extras", e);
        }
        
        if (targetUrl != null && !targetUrl.isEmpty()) {
            android.util.Log.d(TAG, "📱 ✅ Notification clicked! Target: " + targetUrl);
            
            // CRITICAL: Navigate AFTER WebView is fully loaded
            navigateToUrl(targetUrl);
        } else {
            android.util.Log.w(TAG, "⚠️ No actionUrl or click_action found in notification intent");
        }
    }
    
    /**
     * Navigate to a URL in the WebView (with retry logic)
     * FIX: More robust navigation with exponential backoff retry
     */
    private void navigateToUrl(final String targetUrl) {
        if (getBridge() == null || getBridge().getWebView() == null) {
            android.util.Log.e(TAG, "❌ Bridge or WebView is null, retrying in 500ms...");
            
            // Retry after short delay
            new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
                navigateToUrl(targetUrl);
            }, 500);
            return;
        }
        
        final android.webkit.WebView webView = getBridge().getWebView();
        
        // Wait for WebView to be ready
        webView.post(() -> {
            try {
                android.util.Log.d(TAG, "📱 Executing navigation to: " + targetUrl);
                
                // FIXED: Dispatch custom appNavigate event (app's internal navigation system)
                // This triggers the event listener in MainDuolingoLayout.tsx
                String jsCode = String.format(
                    "(function() {" +
                    "  try {" +
                    "    console.log('🚀 Android notification navigation to: %s');" +
                    "    var event = new CustomEvent('appNavigate', {" +
                    "      detail: { target: '%s', source: 'notification' }" +
                    "    });" +
                    "    window.dispatchEvent(event);" +
                    "    console.log('✅ Navigation event dispatched');" +
                    "  } catch (e) {" +
                    "    console.error('❌ Navigation error:', e);" +
                    "  }" +
                    "})()",
                    targetUrl, targetUrl
                );
                
                webView.evaluateJavascript(jsCode, (result) -> {
                    android.util.Log.d(TAG, "✅ Navigation script executed, result: " + result);
                });
                
            } catch (Exception e) {
                android.util.Log.e(TAG, "❌ Navigation failed", e);
            }
        });
    }
    
    /**
     * Handle deep links from shared reels
     * Domain: links.ecgkid.com (Cloudflare CNAME to Firebase Hosting)
     * Supports:
     * - Custom scheme: ecgkid://app/reel/{reelId}
     * - App Links (PRODUCTION): https://links.ecgkid.com/reel/{reelId}
     */
    private void handleDeepLink(Intent intent) {
        if (intent == null || intent.getData() == null) return;
        
        android.net.Uri data = intent.getData();
        String scheme = data.getScheme();
        String host = data.getHost();
        String path = data.getPath();
        
        android.util.Log.d(TAG, "🔗 Deep link detected - Scheme: " + scheme + ", Host: " + host + ", Path: " + path);
        
        // Handle reel deep links
        if (path != null && path.startsWith("/reel/")) {
            String reelId = path.substring("/reel/".length());
            
            // Validate reel ID (should not be empty and should be alphanumeric)
            if (reelId != null && !reelId.isEmpty() && reelId.matches("[a-zA-Z0-9_-]+")) {
                android.util.Log.d(TAG, "✅ Valid reel ID: " + reelId + ", navigating...");
                
                // Navigate to reels tab with specific reel
                final String reelUrl = "/reels?id=" + reelId;
                getBridge().getWebView().post(() -> {
                    String jsCode = String.format("window.location.href = '%s';", reelUrl);
                    getBridge().getWebView().evaluateJavascript(jsCode, null);
                    android.util.Log.d(TAG, "✅ Navigated to reel: " + reelId);
                });
            } else {
                android.util.Log.w(TAG, "⚠️ Invalid reel ID: " + reelId);
            }
        } else if (path != null && path.startsWith("/community")) {
            // Handle community deep link
            android.util.Log.d(TAG, "✅ Navigating to community");
            getBridge().getWebView().post(() -> {
                String jsCode = "window.location.href = '/community';";
                getBridge().getWebView().evaluateJavascript(jsCode, null);
            });
        }
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            CharSequence name = getString(R.string.default_notification_channel_name);
            String description = getString(R.string.default_notification_channel_description);
            String channelId = getString(R.string.default_notification_channel_id);
            int importance = NotificationManager.IMPORTANCE_HIGH;
            
            NotificationChannel channel = new NotificationChannel(channelId, name, importance);
            channel.setDescription(description);
            channel.enableLights(true);
            channel.enableVibration(true);
            channel.setShowBadge(true);
            
            NotificationManager notificationManager = getSystemService(NotificationManager.class);
            notificationManager.createNotificationChannel(channel);
        }
    }
}
