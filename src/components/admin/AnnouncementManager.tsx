// Admin Panel for Community Announcements
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Plus,
  Edit,
  Trash2,
  Send,
  Calendar,
  Eye,
  EyeOff,
  Image as ImageIcon,
  X,
  Clock,
  TrendingUp,
  Users,
  MousePointer,
  XCircle,
  Save,
  Upload,
  Sparkles,
  Trophy,
  Heart,
  BookOpen,
  Gift,
  Rocket,
  Flame,
  Check,
  AlertCircle,
  ArrowLeft
} from 'lucide-react';
import { Timestamp } from 'firebase/firestore';
import { announcementService } from '@/services/announcementService';
import type {
  CommunityAnnouncement,
  AnnouncementIcon,
  AnnouncementColor,
  AnnouncementPriority,
  ActionType
} from '@/types/announcement';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { auth } from '@/firebase';

// Icon mapping for preview
const iconMap = {
  bell: Bell,
  trophy: Trophy,
  calendar: Calendar,
  book: BookOpen,
  heart: Heart,
  sparkles: Sparkles,
  gift: Gift,
  rocket: Rocket,
  fire: Flame,
};

// Color theme mapping
const colorThemes = {
  blue: { bg: 'from-blue-500 to-blue-600', text: 'text-blue-700', badge: 'bg-blue-100' },
  purple: { bg: 'from-purple-500 to-purple-600', text: 'text-purple-700', badge: 'bg-purple-100' },
  pink: { bg: 'from-pink-500 to-pink-600', text: 'text-pink-700', badge: 'bg-pink-100' },
  orange: { bg: 'from-orange-500 to-orange-600', text: 'text-orange-700', badge: 'bg-orange-100' },
  green: { bg: 'from-green-500 to-green-600', text: 'text-green-700', badge: 'bg-green-100' },
  red: { bg: 'from-red-500 to-red-600', text: 'text-red-700', badge: 'bg-red-100' },
};

interface AnnouncementFormData {
  title: string;
  message: string;
  icon: AnnouncementIcon;
  color: AnnouncementColor;
  priority: AnnouncementPriority;
  imageUrl: string;
  actionButtonText: string;
  actionType: ActionType;
  actionTarget: string;
  externalUrl: string;
  openInBrowser: boolean;
  expiresAt: string;
  scheduledFor: string;
  isActive: boolean;
}

const AnnouncementManager: React.FC = () => {
  const navigate = useNavigate();
  const [announcements, setAnnouncements] = useState<CommunityAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  
  // Empty form template
  const emptyForm: AnnouncementFormData = {
    title: '',
    message: '',
    icon: 'bell',
    color: 'blue',
    priority: 'normal',
    imageUrl: '',
    actionButtonText: '',
    actionType: 'none',
    actionTarget: '',
    externalUrl: '',
    openInBrowser: false,
    expiresAt: '',
    scheduledFor: '',
    isActive: true,
  };
  
  const [formData, setFormData] = useState<AnnouncementFormData>(emptyForm);
  const [filter, setFilter] = useState<'all' | 'active' | 'scheduled' | 'expired'>('all');
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check admin status
  useEffect(() => {
    const checkAdmin = async () => {
      // Wait for auth to be ready
      const unsubscribe = auth.onAuthStateChanged((currentUser) => {
        if (!currentUser) {
          console.log('❌ Not authenticated');
          setIsAdmin(false);
          setAuthChecked(true);
          toast({
            title: '🔒 Access Denied',
            description: 'Please sign in first',
            variant: 'destructive'
          });
          navigate('/');
          return;
        }

        const userId = currentUser.uid;
        const userEmail = currentUser.email || '';
        const adminStatus = announcementService.isAdminUser(userId, userEmail);
        
        console.log('🔐 Admin check:', { 
          userId, 
          userEmail, 
          isAdmin: adminStatus,
          adminEmails: ['rajkalalereddy@gmail.com', 'ecgkidportal@gmail.com', 'epulsepoints@gmail.com']
        });
        
        setIsAdmin(adminStatus);
        setAuthChecked(true);

        if (!adminStatus) {
          console.error('❌ Access denied for:', userEmail);
          toast({
            title: '🔒 Access Denied',
            description: `Your email (${userEmail}) is not authorized`,
            variant: 'destructive'
          });
          navigate('/');
        } else {
          console.log('✅ Admin access granted for:', userEmail);
        }
      });

      // Cleanup subscription
      return () => unsubscribe();
    };

    checkAdmin();
  }, [navigate]);

  // Load announcements (only after admin check passes)
  useEffect(() => {
    // Wait for auth check to complete and verify admin status
    if (!authChecked || !isAdmin) {
      return;
    }

    console.log('📋 Loading announcements...');
    const unsubscribe = announcementService.subscribeToAllAnnouncements((data) => {
      console.log('✅ Loaded', data.length, 'announcements');
      setAnnouncements(data);
      setLoading(false);
    });
    return unsubscribe;
  }, [authChecked, isAdmin]);

  // Handle form changes
  const updateFormData = (field: keyof AnnouncementFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Handle image upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      toast({ title: '❌ Invalid File', description: 'Please upload an image file', variant: 'destructive' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: '❌ File Too Large', description: 'Image must be under 5MB', variant: 'destructive' });
      return;
    }

    setUploadingImage(true);
    try {
      // Convert to base64 for preview (in production, upload to Firebase Storage)
      const reader = new FileReader();
      reader.onloadend = () => {
        updateFormData('imageUrl', reader.result as string);
        toast({ title: '✅ Image Uploaded', description: 'Image added to announcement' });
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast({ title: '❌ Upload Failed', description: 'Could not upload image', variant: 'destructive' });
    } finally {
      setUploadingImage(false);
    }
  };

  // Create or update announcement
  const handleSubmit = async () => {
    // Validation
    if (!formData.title.trim() || !formData.message.trim()) {
      toast({ title: '❌ Validation Error', description: 'Title and message are required', variant: 'destructive' });
      return;
    }

    try {
      // Prepare action button with internal and external support
      const actionButton = formData.actionButtonText && formData.actionType !== 'none'
        ? {
            text: formData.actionButtonText,
            type: formData.actionType,
            ...(formData.actionType === 'internal' && formData.actionTarget && {
              destination: formData.actionTarget,
              target: formData.actionTarget, // Backward compatibility
            }),
            ...(formData.actionType === 'external' && formData.externalUrl && {
              externalUrl: formData.externalUrl,
              openInBrowser: formData.openInBrowser,
            }),
          }
        : null;

      const announcementData: Omit<CommunityAnnouncement, 'id' | 'createdAt' | 'stats' | 'updatedAt'> = {
        title: formData.title.trim(),
        message: formData.message.trim(),
        icon: formData.icon,
        color: formData.color,
        priority: formData.priority,
        ...(formData.imageUrl && { imageUrl: formData.imageUrl }),
        ...(actionButton && { actionButton }),
        ...(formData.expiresAt && { expiresAt: Timestamp.fromDate(new Date(formData.expiresAt)) }),
        ...(formData.scheduledFor && { scheduledFor: Timestamp.fromDate(new Date(formData.scheduledFor)) }),
        isActive: formData.isActive,
        // Add notification config for Cloud Function trigger
        notificationConfig: {
          sendNotification: true,
          notificationSent: false,
          notificationTitle: formData.title.trim(),
          notificationBody: formData.message.trim().substring(0, 150), // Limit to 150 chars
          scheduledFor: formData.scheduledFor ? Timestamp.fromDate(new Date(formData.scheduledFor)) : null
        }
      };

      if (editingId) {
        await announcementService.updateAnnouncement(editingId, announcementData);
        toast({ title: '✅ Announcement Updated', description: 'Changes saved successfully' });
      } else {
        const announcementId = await announcementService.createAnnouncement(announcementData);
        console.log('📢 Announcement created with ID:', announcementId);
        console.log('📢 Notification config:', announcementData.notificationConfig);
        toast({ 
          title: '✅ Announcement Created', 
          description: announcementData.notificationConfig?.sendNotification 
            ? 'Notification will be sent via Cloud Function' 
            : 'Notification disabled for this announcement'
        });
      }

      // Reset form
      setFormData(emptyForm);
      setEditingId(null);
      setShowForm(false);
    } catch (error: any) {
      toast({ title: '❌ Error', description: error.message, variant: 'destructive' });
    }
  };

  // Edit announcement
  const handleEdit = (announcement: CommunityAnnouncement) => {
    setEditingId(announcement.id!);
    setFormData({
      title: announcement.title,
      message: announcement.message,
      icon: announcement.icon,
      color: announcement.color,
      priority: announcement.priority,
      imageUrl: announcement.imageUrl || '',
      actionButtonText: announcement.actionButton?.text || '',
      actionType: announcement.actionButton?.type || 'none',
      actionTarget: announcement.actionButton?.destination || announcement.actionButton?.target || '',
      externalUrl: announcement.actionButton?.externalUrl || '',
      openInBrowser: announcement.actionButton?.openInBrowser || false,
      expiresAt: announcement.expiresAt ? format(announcement.expiresAt.toDate(), "yyyy-MM-dd'T'HH:mm") : '',
      scheduledFor: announcement.scheduledFor ? format(announcement.scheduledFor.toDate(), "yyyy-MM-dd'T'HH:mm") : '',
      isActive: announcement.isActive ?? true,
    });
    setShowForm(true);
  };

  // Delete announcement
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this announcement?')) return;
    try {
      await announcementService.deleteAnnouncement(id);
      toast({ title: '✅ Deleted', description: 'Announcement removed successfully' });
    } catch (error: any) {
      toast({ title: '❌ Error', description: error.message, variant: 'destructive' });
    }
  };

  // Toggle announcement active status
  const toggleActive = async (announcement: CommunityAnnouncement) => {
    try {
      await announcementService.updateAnnouncement(announcement.id!, {
        isActive: !announcement.isActive,
      });
      toast({
        title: announcement.isActive ? '🔴 Deactivated' : '🟢 Activated',
        description: `Announcement ${announcement.isActive ? 'hidden from' : 'visible to'} users`,
      });
    } catch (error: any) {
      toast({ title: '❌ Error', description: error.message, variant: 'destructive' });
    }
  };

  // Resend notification
  const handleResend = async (id: string) => {
    try {
      await announcementService.resendNotification(id);
      toast({ title: '✅ Notification Sent', description: 'Push notification delivered to users' });
    } catch (error: any) {
      toast({ title: '❌ Error', description: error.message, variant: 'destructive' });
    }
  };

  // Filter announcements
  const filteredAnnouncements = announcements.filter((announcement) => {
    if (filter === 'all') return true;
    const now = new Date();
    if (filter === 'active') return announcement.isActive && (!announcement.expiresAt || announcement.expiresAt.toDate() > now);
    if (filter === 'scheduled') return announcement.scheduledFor && announcement.scheduledFor.toDate() > now;
    if (filter === 'expired') return announcement.expiresAt && announcement.expiresAt.toDate() < now;
    return true;
  });

  // Calculate analytics
  const analytics = {
    total: announcements.length,
    active: announcements.filter((a) => a.isActive).length,
    totalViews: announcements.reduce((sum, a) => sum + (a.stats?.views || 0), 0),
    totalClicks: announcements.reduce((sum, a) => sum + (a.stats?.clicks || 0), 0),
    totalDismisses: announcements.reduce((sum, a) => sum + (a.stats?.dismisses || a.stats?.dismissed || 0), 0),
  };

  // Show loading while checking auth
  if (!authChecked || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"
          />
          <p className="text-gray-600 font-medium">{!authChecked ? 'Checking permissions...' : 'Loading announcements...'}</p>
        </div>
      </div>
    );
  }

  // Don't render if not admin
  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 sm:p-6">
      {/* Header - Mobile Responsive */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto mb-4 sm:mb-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 sm:mb-6">
          <div className="flex items-center gap-3 sm:gap-4">
            <Button
              onClick={() => navigate('/community')}
              variant="outline"
              size="icon"
              className="shrink-0"
            >
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2 sm:gap-3">
                <Bell className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-blue-600 shrink-0" />
                <span className="truncate">Announcements</span>
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 mt-1 hidden sm:block">Create and manage community announcements</p>
            </div>
          </div>
          <Button onClick={() => { setShowForm(true); setEditingId(null); setFormData(emptyForm); }} size="lg" className="gap-2 w-full sm:w-auto">
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="sm:inline">New Announcement</span>
          </Button>
        </div>

        {/* Analytics Cards - Mobile Responsive */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-4 sm:mb-6">
          <motion.div whileHover={{ scale: 1.02 }} className="bg-white rounded-xl p-4 shadow-md">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Bell className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{analytics.total}</p>
                <p className="text-xs text-gray-500">Total</p>
              </div>
            </div>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }} className="bg-white rounded-xl p-4 shadow-md">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Check className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{analytics.active}</p>
                <p className="text-xs text-gray-500">Active</p>
              </div>
            </div>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }} className="bg-white rounded-xl p-4 shadow-md">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Eye className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{analytics.totalViews}</p>
                <p className="text-xs text-gray-500">Views</p>
              </div>
            </div>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }} className="bg-white rounded-xl p-4 shadow-md">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <MousePointer className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{analytics.totalClicks}</p>
                <p className="text-xs text-gray-500">Clicks</p>
              </div>
            </div>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }} className="bg-white rounded-xl p-4 shadow-md">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <XCircle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{analytics.totalDismisses}</p>
                <p className="text-xs text-gray-500">Dismissed</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Filter Tabs - Mobile Responsive */}
        <div className="flex gap-2 bg-white rounded-xl p-2 shadow-md overflow-x-auto">
          {(['all', 'active', 'scheduled', 'expired'] as const).map((tab) => {
            const now = new Date();
            const count = tab === 'all' ? announcements.length :
              tab === 'active' ? announcements.filter((a) => a.isActive).length :
              tab === 'scheduled' ? announcements.filter((a) => a.scheduledFor && a.scheduledFor.toDate() > now).length :
              announcements.filter((a) => a.expiresAt && a.expiresAt.toDate() < now).length;
            
            return (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={cn(
                  'flex-1 py-2 px-4 rounded-lg font-medium transition-all capitalize',
                  filter === tab
                    ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                    : 'text-gray-600 hover:bg-gray-100'
                )}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Announcements List */}
      <div className="max-w-7xl mx-auto space-y-4">
        <AnimatePresence>
          {filteredAnnouncements.map((announcement) => {
            const IconComponent = iconMap[announcement.icon];
            const theme = colorThemes[announcement.color];
            const now = new Date();
            const isExpired = announcement.expiresAt && announcement.expiresAt.toDate().getTime() < now.getTime();
            const isScheduled = announcement.scheduledFor && announcement.scheduledFor.toDate().getTime() > now.getTime();

            return (
              <motion.div
                key={announcement.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={cn(
                  'bg-white rounded-xl shadow-lg overflow-hidden',
                  !announcement.isActive && 'opacity-60'
                )}
              >
                <div className="flex items-start gap-4 p-4">
                  {/* Icon */}
                  <div className={cn('p-3 rounded-xl bg-gradient-to-br', theme.bg, 'shrink-0')}>
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h3 className="text-lg font-bold text-gray-900">{announcement.title}</h3>
                          {announcement.priority === 'urgent' && (
                            <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-bold rounded-full">URGENT</span>
                          )}
                          {announcement.priority === 'high' && (
                            <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-xs font-bold rounded-full">HIGH</span>
                          )}
                          {isExpired && (
                            <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-bold rounded-full">EXPIRED</span>
                          )}
                          {isScheduled && (
                            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded-full">SCHEDULED</span>
                          )}
                          {!announcement.isActive && (
                            <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-bold rounded-full">INACTIVE</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 line-clamp-2">{announcement.message}</p>
                      </div>
                    </div>

                    {/* Image Preview */}
                    {announcement.imageUrl && (
                      <img src={announcement.imageUrl} alt="" className="w-full h-32 object-cover rounded-lg mb-3" />
                    )}

                    {/* Stats */}
                    <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {announcement.stats?.views || 0} views
                      </span>
                      <span className="flex items-center gap-1">
                        <MousePointer className="w-3 h-3" />
                        {announcement.stats?.clicks || 0} clicks
                      </span>
                      <span className="flex items-center gap-1">
                        <XCircle className="w-3 h-3" />
                        {announcement.stats?.dismisses || 0} dismissed
                      </span>
                      {announcement.expiresAt && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Expires {format(announcement.expiresAt.toDate(), 'MMM d, h:mm a')}
                        </span>
                      )}
                      {announcement.scheduledFor && announcement.scheduledFor.toDate().getTime() > new Date().getTime() && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Scheduled {format(announcement.scheduledFor.toDate(), 'MMM d, h:mm a')}
                        </span>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <Button onClick={() => handleEdit(announcement)} size="sm" variant="outline" className="gap-1">
                        <Edit className="w-3 h-3" />
                        Edit
                      </Button>
                      <Button onClick={() => toggleActive(announcement)} size="sm" variant="outline" className="gap-1">
                        {announcement.isActive ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        {announcement.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Button onClick={() => announcement.id && handleResend(announcement.id)} size="sm" variant="outline" className="gap-1">
                        <Send className="w-3 h-3" />
                        Resend
                      </Button>
                      <Button onClick={() => announcement.id && handleDelete(announcement.id)} size="sm" variant="destructive" className="gap-1">
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredAnnouncements.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-xl shadow-lg p-12 text-center"
          >
            <Bell className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">No announcements found</h3>
            <p className="text-gray-600 mb-6">Create your first announcement to notify users</p>
            <Button onClick={() => { setShowForm(true); setEditingId(null); setFormData(emptyForm); }} size="lg" className="gap-2">
              <Plus className="w-5 h-5" />
              Create Announcement
            </Button>
          </motion.div>
        )}
      </div>

      {/* Create/Edit Form Dialog - Mobile Responsive */}
      <Dialog open={showForm} onOpenChange={(open) => { setShowForm(open); if (!open) { setEditingId(null); setFormData(emptyForm); } }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-xl sm:text-2xl font-bold">
              {editingId ? 'Edit Announcement' : 'Create Announcement'}
            </DialogTitle>
            <DialogDescription className="text-sm">
              Fill in the details below to {editingId ? 'update' : 'create'} your announcement
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {/* Title */}
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => updateFormData('title', e.target.value)}
                placeholder="Exciting new feature!"
                className="mt-1"
              />
            </div>

            {/* Message */}
            <div>
              <Label htmlFor="message">Message *</Label>
              <Textarea
                id="message"
                value={formData.message}
                onChange={(e) => updateFormData('message', e.target.value)}
                placeholder="Check out our new premium exam module..."
                rows={3}
                className="mt-1"
              />
            </div>

            {/* Icon & Color */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Icon</Label>
                <Select value={formData.icon} onValueChange={(value) => updateFormData('icon', value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(iconMap).map((icon) => {
                      const IconComp = iconMap[icon as AnnouncementIcon];
                      return (
                        <SelectItem key={icon} value={icon}>
                          <div className="flex items-center gap-2">
                            <IconComp className="w-4 h-4" />
                            <span className="capitalize">{icon}</span>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Color</Label>
                <Select value={formData.color} onValueChange={(value) => updateFormData('color', value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(colorThemes).map((color) => (
                      <SelectItem key={color} value={color}>
                        <div className="flex items-center gap-2">
                          <div className={cn('w-4 h-4 rounded-full bg-gradient-to-br', colorThemes[color as AnnouncementColor].bg)} />
                          <span className="capitalize">{color}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Priority */}
            <div>
              <Label>Priority</Label>
              <Select value={formData.priority} onValueChange={(value) => updateFormData('priority', value)}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Image Upload */}
            <div>
              <Label>Image (Optional)</Label>
              <div className="mt-1">
                {formData.imageUrl ? (
                  <div className="relative">
                    <img src={formData.imageUrl} alt="Preview" className="w-full h-48 object-cover rounded-lg" />
                    <Button
                      onClick={() => updateFormData('imageUrl', '')}
                      size="sm"
                      variant="destructive"
                      className="absolute top-2 right-2 gap-1"
                    >
                      <X className="w-4 h-4" />
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition-colors"
                  >
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Click to upload image</p>
                    <p className="text-xs text-gray-400 mt-1">Max 5MB • JPG, PNG, GIF</p>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>
            </div>

            {/* Action Button - Internal & External Navigation */}
            <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
              <div>
                <Label>Action Button (Optional)</Label>
                <p className="text-xs text-gray-500 mt-1">Add a button to navigate users or open external links</p>
              </div>
              
              {/* Action Type Selector */}
              <div>
                <Label>Button Type</Label>
                <Select value={formData.actionType} onValueChange={(value) => {
                  updateFormData('actionType', value);
                  // Reset fields when changing type
                  if (value === 'none') {
                    updateFormData('actionButtonText', '');
                    updateFormData('actionTarget', '');
                    updateFormData('externalUrl', '');
                  }
                }}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">❌ No Action Button</SelectItem>
                    <SelectItem value="internal">📱 Internal Navigation</SelectItem>
                    <SelectItem value="external">🌐 External URL</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Button Label (shown for both internal and external) */}
              {formData.actionType !== 'none' && (
                <>
                  <div>
                    <Label>Button Label *</Label>
                    <Input
                      value={formData.actionButtonText}
                      onChange={(e) => updateFormData('actionButtonText', e.target.value)}
                      placeholder="View Now"
                      className="mt-1"
                    />
                  </div>

                  {/* Internal Navigation */}
                  {formData.actionType === 'internal' && (
                    <div>
                      <Label>Destination *</Label>
                      <Select value={formData.actionTarget} onValueChange={(value) => updateFormData('actionTarget', value)}>
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select where to navigate" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ecg-master">📚 ECG Master Hub</SelectItem>
                          <SelectItem value="shop">🛒 Shop</SelectItem>
                          <SelectItem value="community">👥 Community</SelectItem>
                          <SelectItem value="profile">👤 Profile</SelectItem>
                          <SelectItem value="achievements">🏆 Achievements</SelectItem>
                          <SelectItem value="leaderboard">📊 Leaderboard</SelectItem>
                          <SelectItem value="simulator">💓 ECG Simulator</SelectItem>
                          <SelectItem value="algorithm">🧠 ACLS Algorithm</SelectItem>
                          <SelectItem value="daily-tasks">✅ Daily Tasks</SelectItem>
                          <SelectItem value="favorites">⭐ Favorites</SelectItem>
                          <SelectItem value="reels">🎬 Reels</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-green-600 mt-1">✓ Button will navigate within the app</p>
                    </div>
                  )}

                  {/* External URL */}
                  {formData.actionType === 'external' && (
                    <>
                      <div>
                        <Label>External URL *</Label>
                        <Input
                          value={formData.externalUrl}
                          onChange={(e) => updateFormData('externalUrl', e.target.value)}
                          placeholder="https://example.com"
                          className="mt-1"
                          type="url"
                        />
                        <p className="text-xs text-gray-500 mt-1">Enter full URL (https://...)</p>
                      </div>
                      <div className="flex items-center gap-2 p-3 bg-white rounded-md border">
                        <input
                          type="checkbox"
                          id="openInBrowser"
                          checked={formData.openInBrowser}
                          onChange={(e) => updateFormData('openInBrowser', e.target.checked)}
                          className="w-4 h-4"
                        />
                        <div className="flex-1">
                          <Label htmlFor="openInBrowser" className="cursor-pointer font-medium">
                            Open in device browser
                          </Label>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {formData.openInBrowser 
                              ? '🌐 Opens in Chrome/Safari (leaves app)' 
                              : '📱 Opens in in-app browser (stays in app)'}
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>

            {/* Scheduling */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="scheduledFor">Schedule For (Optional)</Label>
                <Input
                  id="scheduledFor"
                  type="datetime-local"
                  value={formData.scheduledFor}
                  onChange={(e) => updateFormData('scheduledFor', e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="expiresAt">Expires At (Optional)</Label>
                <Input
                  id="expiresAt"
                  type="datetime-local"
                  value={formData.expiresAt}
                  onChange={(e) => updateFormData('expiresAt', e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>

            {/* Active Status */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => updateFormData('isActive', e.target.checked)}
                className="w-4 h-4"
              />
              <Label htmlFor="isActive" className="cursor-pointer">
                Activate immediately
              </Label>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 pt-4">
              <Button onClick={() => { setShowForm(false); setEditingId(null); setFormData(emptyForm); }} variant="outline">
                Cancel
              </Button>
              <Button onClick={handleSubmit} className="gap-2">
                <Save className="w-4 h-4" />
                {editingId ? 'Update' : 'Create'} Announcement
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AnnouncementManager;
