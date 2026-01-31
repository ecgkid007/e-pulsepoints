/**
 * Unified Notification Hook
 *
 * React hook for managing notifications throughout the app.
 * Now using push notification system instead of unifiedNotificationService.
 */
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';

export const useNotifications = () => {
    const { user, loading: authLoading } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isServiceReady, setIsServiceReady] = useState(true);

    // Note: Notifications now handled by push notification system
    
    // Fetch notifications when user changes
    const refreshNotifications = useCallback(async () => {
        if (!user || authLoading) {
            setNotifications([]);
            setIsLoading(false);
            return;
        }
        // Note: Push notification system handles notification fetching
        setNotifications([]);
        setIsLoading(false);
    }, [user, authLoading]);

    // Initial load
    useEffect(() => {
        if (!user || authLoading) return;
        refreshNotifications();
    }, [user, authLoading, refreshNotifications]);

    // Mark notification as read
    const markAsRead = useCallback(async (id) => {
        try {
            // Note: Push notification system handles read status
            setNotifications(prev => prev.map(notification => 
                notification.id === id ? { ...notification, read: true } : notification
            ));
        } catch (err) {
            console.error('Error marking notification as read:', err);
            setError('Failed to mark notification as read');
        }
    }, []);

    // Create new notification
    const createNotification = useCallback(async (data) => {
        if (!user) {
            setError('User not authenticated');
            return;
        }
        try {
            // Note: Push notification system handles notification creation
            console.log('Creating notification via push system:', data);
        } catch (err) {
            console.error('Error creating notification:', err);
            setError('Failed to create notification');
        }
    }, [user]);
    // Clear error
    const clearError = useCallback(() => {
        setError(null);
    }, []);
    // Calculate unread count
    const unreadCount = notifications.filter(n => !n.read).length;
    return {
        notifications,
        unreadCount,
        isLoading,
        error,
        markAsRead,
        createNotification,
        refreshNotifications,
        clearError,
        isServiceReady
    };
};
export default useNotifications;
