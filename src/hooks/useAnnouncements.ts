// Custom React Hook for Community Announcements
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { announcementService } from '@/services/announcementService';
import type { CommunityAnnouncement } from '@/types/announcement';
import { useGameState } from './useGameState';
import { useToast } from '@/components/ui/use-toast';

export interface UseAnnouncementsReturn {
  announcements: CommunityAnnouncement[];
  loading: boolean;
  error: string | null;
  dismissedIds: string[];
  dismissAnnouncement: (id: string) => Promise<void>;
  handleAnnouncementClick: (announcement: CommunityAnnouncement) => void;
  trackView: (id: string) => void;
  refetch: () => Promise<void>;
}

/**
 * Custom hook for managing community announcements
 * Handles real-time updates, dismissals, tracking, and navigation
 */
export function useAnnouncements(options?: { onNavigate?: (destination: string) => void }): UseAnnouncementsReturn {
  const [announcements, setAnnouncements] = useState<CommunityAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  
  const { gameState } = useGameState();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { onNavigate } = options || {};

  // Load dismissed announcements from cache and Firestore
  useEffect(() => {
    const loadDismissedAnnouncements = async () => {
      if (!gameState.user) return;

      try {
        // Try localStorage first (faster)
        const cachedDismissed = localStorage.getItem(`dismissed_announcements_${gameState.user.id}`);
        if (cachedDismissed) {
          setDismissedIds(JSON.parse(cachedDismissed));
        }

        // Fetch from Firestore (authoritative)
        const dismissed = await announcementService.getUserDismissedAnnouncements(gameState.user.id);
        setDismissedIds(dismissed);
        
        // Update cache
        localStorage.setItem(
          `dismissed_announcements_${gameState.user.id}`,
          JSON.stringify(dismissed)
        );
      } catch (err) {
        console.error('Error loading dismissed announcements:', err);
      }
    };

    loadDismissedAnnouncements();
  }, [gameState.user]);

  // Subscribe to active announcements
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let isMounted = true;

    const subscribe = () => {
      setLoading(true);
      setError(null);

      try {
        unsubscribe = announcementService.subscribeToActiveAnnouncements((announcementsData) => {
          if (!isMounted) return;

          try {
            // Filter out dismissed announcements
            const filtered = announcementsData.filter(
              announcement => !dismissedIds.includes(announcement.id || '')
            );
            
            setAnnouncements(filtered);
            setLoading(false);
          } catch (err) {
            console.error('Error processing announcements:', err);
            setError('Failed to load announcements');
            setLoading(false);
          }
        });
      } catch (err) {
        console.error('Error subscribing to announcements:', err);
        setError('Failed to subscribe to announcements');
        setLoading(false);
      }
    };

    subscribe();

    return () => {
      isMounted = false;
      if (unsubscribe) {
        try {
          unsubscribe();
        } catch (err) {
          console.error('Error cleaning up announcement subscription:', err);
        }
      }
    };
  }, [dismissedIds]);

  // Track view when announcement is visible
  const trackView = useCallback((announcementId: string) => {
    if (!gameState.user) return;

    // Debounce view tracking (only once per session)
    const viewedKey = `viewed_announcement_${announcementId}_${Date.now()}`;
    const recentlyViewed = sessionStorage.getItem(viewedKey);

    if (recentlyViewed) return;

    announcementService.trackView(announcementId, gameState.user.id);
    sessionStorage.setItem(viewedKey, 'true');
  }, [gameState.user]);

  // Dismiss announcement
  const dismissAnnouncement = useCallback(async (announcementId: string) => {
    if (!gameState.user) {
      toast({
        title: 'Sign in required',
        description: 'Please sign in to dismiss announcements',
        variant: 'destructive'
      });
      return;
    }

    try {
      await announcementService.dismissAnnouncement(announcementId, gameState.user.id);
      
      // Update local state
      const newDismissedIds = [...dismissedIds, announcementId];
      setDismissedIds(newDismissedIds);
      
      // Update cache
      localStorage.setItem(
        `dismissed_announcements_${gameState.user.id}`,
        JSON.stringify(newDismissedIds)
      );

      toast({
        title: 'Announcement dismissed',
        description: 'You won\'t see this announcement again',
        duration: 2000
      });
    } catch (err) {
      console.error('Error dismissing announcement:', err);
      toast({
        title: 'Error',
        description: 'Failed to dismiss announcement',
        variant: 'destructive'
      });
    }
  }, [gameState.user, dismissedIds, toast]);

  // Handle announcement action button click
  const handleAnnouncementClick = useCallback(async (announcement: CommunityAnnouncement) => {
    console.log('🎯 handleAnnouncementClick called');
    console.log('📦 Full announcement object:', announcement);
    
    if (!announcement.id) {
      console.warn('⚠️ No announcement ID');
      return;
    }

    if (!announcement.actionButton) {
      console.warn('⚠️ No action button configured');
      return;
    }

    // Track click
    if (gameState.user) {
      console.log('📊 Tracking click for user:', gameState.user.id);
      await announcementService.trackClick(announcement.id, gameState.user.id);
    }

    // Handle navigation
    console.log('🚀 Calling handleAnnouncementAction with destination:', announcement.actionButton.destination || announcement.actionButton.target);
    
    // Use onNavigate callback if provided (for tab-based navigation)
    // Otherwise fall back to React Router navigate
    announcementService.handleAnnouncementAction(announcement, navigate, onNavigate);

    toast({
      title: '📍 Navigating...',
      description: announcement.actionButton?.text || announcement.actionButton?.label || 'Opening content',
      duration: 2000
    });
  }, [gameState.user, navigate, toast, onNavigate]);

  // Refetch announcements
  const refetch = useCallback(async () => {
    setLoading(true);
    // Real-time listener will update automatically
    setTimeout(() => setLoading(false), 500);
  }, []);

  return {
    announcements,
    loading,
    error,
    dismissedIds,
    dismissAnnouncement,
    handleAnnouncementClick,
    trackView,
    refetch
  };
}
