package com.ecgkid.pulsepoints;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.util.Log;

import androidx.core.app.NotificationCompat;

import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

import org.json.JSONObject;

/**
 * Custom Firebase Messaging Service for handling push notifications
 * Handles both foreground and background notifications with custom click actions
 */
public class MyFirebaseMessagingService extends FirebaseMessagingService {
    private static final String TAG = "FCMService";
    
    // Notification channels for Android O+
    private static final String ANNOUNCEMENT_CHANNEL_ID = "announcements";
    private static final String GENERAL_CHANNEL_ID = "general";
    private static final String HIGH_PRIORITY_CHANNEL_ID = "high_priority";

    @Override
    public void onCreate() {
        super.onCreate();
        createNotificationChannels();
    }

    /**
     * Called when a new FCM token is generated
     */
    @Override
    public void onNewToken(String token) {
        super.onNewToken(token);
        Log.d(TAG, "New FCM Token: " + token);
        
        // Token is automatically handled by Capacitor Push Notifications plugin
        // Additional custom handling can be added here if needed
    }

    /**
     * Called when a message is received
     * CRITICAL: Handles BOTH notification and data-only payloads
     * Data-only payloads ensure app receives tap events properly
     */
    @Override
    public void onMessageReceived(RemoteMessage remoteMessage) {
        super.onMessageReceived(remoteMessage);
        
        Log.d(TAG, "Message received from: " + remoteMessage.getFrom());
        
        String title = null;
        String body = null;
        String channelId = null;
        String priority = null;
        String clickAction = null;
        String actionUrl = null;
        
        // Check if message contains notification payload (legacy support)
        if (remoteMessage.getNotification() != null) {
            title = remoteMessage.getNotification().getTitle();
            body = remoteMessage.getNotification().getBody();
            
            Log.d(TAG, "Notification payload - Title: " + title + ", Body: " + body);
        }
        
        // CRITICAL: Data-only payloads (preferred for tap handling)
        // Cloud Functions send data-only to ensure app receives tap events
        if (remoteMessage.getData().size() > 0) {
            Log.d(TAG, "Message data payload: " + remoteMessage.getData());
            
            // Extract notification display fields from data
            if (title == null) title = remoteMessage.getData().get("title");
            if (body == null) body = remoteMessage.getData().get("body");
            
            // Extract action fields
            channelId = remoteMessage.getData().get("channelId");
            priority = remoteMessage.getData().get("priority");
            clickAction = remoteMessage.getData().get("click_action");
            actionUrl = remoteMessage.getData().get("actionUrl");
        }
        
        // Use actionUrl if available, fallback to click_action
        String finalAction = (actionUrl != null && !actionUrl.isEmpty()) ? actionUrl : clickAction;
        
        Log.d(TAG, "Final notification - Title: " + title + ", Body: " + body + ", Action: " + finalAction);
        
        // Display notification if we have title and body
        if (title != null && body != null) {
            // Determine notification channel based on priority
            String notificationChannelId = GENERAL_CHANNEL_ID;
            if ("urgent".equals(priority) || "high".equals(priority)) {
                notificationChannelId = HIGH_PRIORITY_CHANNEL_ID;
            } else if (channelId != null && channelId.equals("announcements")) {
                notificationChannelId = ANNOUNCEMENT_CHANNEL_ID;
            }
            
            sendNotification(title, body, notificationChannelId, finalAction);
        } else {
            Log.w(TAG, "⚠️ Missing title or body, notification not displayed");
        }
    }

    /**
     * Create notification channels for Android O and above
     */
    private void createNotificationChannels() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager notificationManager = getSystemService(NotificationManager.class);
            
            // Announcement Channel
            NotificationChannel announcementChannel = new NotificationChannel(
                ANNOUNCEMENT_CHANNEL_ID,
                "Announcements",
                NotificationManager.IMPORTANCE_HIGH
            );
            announcementChannel.setDescription("Important announcements from ECGKid");
            announcementChannel.enableLights(true);
            announcementChannel.enableVibration(true);
            notificationManager.createNotificationChannel(announcementChannel);
            
            // General Channel
            NotificationChannel generalChannel = new NotificationChannel(
                GENERAL_CHANNEL_ID,
                "General Notifications",
                NotificationManager.IMPORTANCE_DEFAULT
            );
            generalChannel.setDescription("General app notifications");
            notificationManager.createNotificationChannel(generalChannel);
            
            // High Priority Channel
            NotificationChannel highPriorityChannel = new NotificationChannel(
                HIGH_PRIORITY_CHANNEL_ID,
                "Urgent Notifications",
                NotificationManager.IMPORTANCE_HIGH
            );
            highPriorityChannel.setDescription("Urgent notifications requiring immediate attention");
            highPriorityChannel.enableLights(true);
            highPriorityChannel.enableVibration(true);
            notificationManager.createNotificationChannel(highPriorityChannel);
            
            Log.d(TAG, "Notification channels created");
        }
    }

    /**
     * Display notification in system tray
     * CRITICAL: This creates the notification with the PendingIntent that opens the app
     * FIX: Don't include image URLs in Intent extras to avoid exceeding transaction buffer
     */
    private void sendNotification(String title, String messageBody, String channelId, String clickAction) {
        Log.d(TAG, "🔔 Creating notification - Title: " + title + ", Action: " + clickAction);
        
        Intent intent = new Intent(this, MainActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        
        // CRITICAL: Set action to MAIN so it's recognized as app launch
        intent.setAction(Intent.ACTION_MAIN);
        intent.addCategory(Intent.CATEGORY_LAUNCHER);
        
        // CRITICAL FIX: Only add actionUrl/click_action, NOT image URLs
        // Image URLs can be very long and cause Intent transaction buffer overflow
        if (clickAction != null && !clickAction.isEmpty()) {
            // Validate URL is not too long (max 500 chars to be safe)
            if (clickAction.length() <= 500) {
                intent.putExtra("click_action", clickAction);
                intent.putExtra("actionUrl", clickAction);
                Log.d(TAG, "✅ Added action data to intent: " + clickAction);
            } else {
                Log.w(TAG, "⚠️ Click action too long, truncating: " + clickAction.length() + " chars");
                String truncated = clickAction.substring(0, 500);
                intent.putExtra("click_action", truncated);
                intent.putExtra("actionUrl", truncated);
            }
        } else {
            Log.w(TAG, "⚠️ No click action provided for notification");
        }
        
        // CRITICAL: Use FLAG_IMMUTABLE for Android 12+
        // Use unique request code based on System.currentTimeMillis() to avoid PendingIntent collisions
        int pendingIntentFlags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        int requestCode = (int) (System.currentTimeMillis() & 0xFFFF); // Use lower 16 bits for uniqueness
        
        PendingIntent pendingIntent = PendingIntent.getActivity(
            this, 
            requestCode,
            intent,
            pendingIntentFlags
        );

        Uri defaultSoundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
        
        NotificationCompat.Builder notificationBuilder = new NotificationCompat.Builder(this, channelId)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(title)
            .setContentText(messageBody)
            .setAutoCancel(true) // CRITICAL: Auto-dismiss when tapped
            .setSound(defaultSoundUri)
            .setContentIntent(pendingIntent)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC);

        NotificationManager notificationManager = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        
        // Generate unique notification ID
        int notificationId = (int) System.currentTimeMillis();
        notificationManager.notify(notificationId, notificationBuilder.build());
        
        Log.d(TAG, "✅ Notification sent with ID: " + notificationId + ", RequestCode: " + requestCode);
    }
}
