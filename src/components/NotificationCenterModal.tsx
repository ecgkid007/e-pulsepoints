/**
 * 🔔 Notification Center Modal
 * Displays user notifications from Firestore with real-time updates
 */

import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, X, CheckCheck, Trash2, Settings as SettingsIcon, Trophy, BookOpen, Flame, Gift, Heart, Megaphone, Crown } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'achievement' | 'lesson' | 'reminder' | 'streak' | 'reward' | 'system' | 'leaderboard' | 'hearts';
  read: boolean;
  timestamp: Date;
  actionUrl?: string;
  data?: any;
}

interface NotificationCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
}

const notificationIcons = {
  achievement: Trophy,
  lesson: BookOpen,
  reminder: Bell,
  streak: Flame,
  reward: Gift,
  system: Megaphone,
  leaderboard: Crown,
  hearts: Heart
};

const notificationColors = {
  achievement: 'text-yellow-600 bg-yellow-50',
  lesson: 'text-blue-600 bg-blue-50',
  reminder: 'text-purple-600 bg-purple-50',
  streak: 'text-orange-600 bg-orange-50',
  reward: 'text-green-600 bg-green-50',
  system: 'text-indigo-600 bg-indigo-50',
  leaderboard: 'text-pink-600 bg-pink-50',
  hearts: 'text-red-600 bg-red-50'
};

export function NotificationCenterModal({ isOpen, onClose, userId }: NotificationCenterModalProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isOpen || !userId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    // Real-time listener for user notifications
    const notificationsRef = collection(db, 'userNotifications');
    const q = query(
      notificationsRef,
      where('userId', '==', userId),
      orderBy('timestamp', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const notifs: Notification[] = [];
        let unread = 0;

        snapshot.forEach((doc) => {
          const data = doc.data();
          
          // Handle timestamp conversion safely
          let timestamp: Date;
          if (data.timestamp) {
            // Check if it's a Firestore Timestamp with toDate method
            if (typeof data.timestamp.toDate === 'function') {
              timestamp = data.timestamp.toDate();
            } else if (data.timestamp instanceof Date) {
              timestamp = data.timestamp;
            } else if (typeof data.timestamp === 'number') {
              timestamp = new Date(data.timestamp);
            } else {
              timestamp = new Date();
            }
          } else {
            timestamp = new Date();
          }
          
          const notif: Notification = {
            id: doc.id,
            userId: data.userId,
            title: data.title,
            body: data.body,
            type: data.type || 'system',
            read: data.read || false,
            timestamp,
            actionUrl: data.actionUrl,
            data: data.data
          };

          notifs.push(notif);
          if (!notif.read) unread++;
        });

        setNotifications(notifs);
        setUnreadCount(unread);
        setIsLoading(false);
      },
      (error) => {
        console.error('Error fetching notifications:', error);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [isOpen, userId]);

  const markAsRead = async (notificationId: string) => {
    if (!userId) return;

    try {
      const notifRef = doc(db, 'userNotifications', notificationId);
      await updateDoc(notifRef, { read: true });
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    if (!userId) return;

    const unreadNotifs = notifications.filter(n => !n.read);
    
    try {
      await Promise.all(
        unreadNotifs.map(notif => {
          const notifRef = doc(db, 'userNotifications', notif.id);
          return updateDoc(notifRef, { read: true });
        })
      );
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    markAsRead(notification.id);
    
    if (notification.actionUrl) {
      // Navigate to the action URL
      window.location.href = notification.actionUrl;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-bold text-gray-900">Notifications</h3>
              {unreadCount > 0 && (
                <Badge variant="destructive" className="ml-2">
                  {unreadCount}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={markAllAsRead}
                  className="text-xs hover:bg-blue-100"
                >
                  <CheckCheck className="w-4 h-4 mr-1" />
                  Mark all read
                </Button>
              )}
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onClose}
                className="hover:bg-gray-100 p-1"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : notifications.length === 0 ? (
              <div className="text-center py-12 px-4">
                <Bell className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium text-gray-700 mb-2">No notifications yet</p>
                <p className="text-sm text-gray-500">
                  Complete lessons and achieve milestones to receive notifications!
                </p>
              </div>
            ) : (
              <div className="divide-y">
                {notifications.map((notification) => {
                  // GUARD: Fallback to Bell icon if type not found
                  const Icon = notificationIcons[notification.type] || Bell;
                  const colorClass = notificationColors[notification.type] || 'text-gray-600 bg-gray-50';

                  return (
                    <div
                      key={notification.id}
                      className={`p-4 transition-colors cursor-pointer hover:bg-gray-50 ${
                        !notification.read ? 'bg-blue-50/50' : ''
                      }`}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-full ${colorClass} flex-shrink-0`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-semibold text-gray-900 text-sm">
                              {notification.title}
                            </p>
                            {!notification.read && (
                              <div className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0 mt-1" />
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                            {notification.body}
                          </p>
                          <p className="text-xs text-gray-400 mt-2">
                            {formatDistanceToNow(notification.timestamp, { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="p-3 border-t bg-gray-50 text-center">
              <p className="text-xs text-gray-500">
                Showing {notifications.length} most recent notifications
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default NotificationCenterModal;
