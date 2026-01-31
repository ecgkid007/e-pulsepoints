// Admin User Management Service
// Centralized service for checking admin access across the application

interface AdminUser {
  email: string;
  role: 'super-admin' | 'admin';
  permissions: string[];
}

class AdminService {
  private readonly ADMIN_EMAILS: string[] = [
    'ecgkidportal@gmail.com',
    'epulsepoints@gmail.com', 
    'rajkalalereddy@gmail.com'
  ];

  /**
   * Check if a user is an admin by email or user ID
   */
  isAdmin(userId?: string, userEmail?: string): boolean {
    if (!userEmail && !userId) {
      return false;
    }

    // Check by email (primary method)
    if (userEmail) {
      return this.ADMIN_EMAILS.includes(userEmail.toLowerCase());
    }

    // Fallback: check if userId is actually an email
    if (userId && userId.includes('@')) {
      return this.ADMIN_EMAILS.includes(userId.toLowerCase());
    }

    return false;
  }

  /**
   * Get admin permissions for a user
   */
  getAdminPermissions(userEmail?: string): string[] {
    if (!this.isAdmin(undefined, userEmail)) {
      return [];
    }

    return [
      'procedure-video-upload',
      'announcement-management', 
      'user-management',
      'content-moderation',
      'analytics-access'
    ];
  }

  /**
   * Check if user has specific admin permission
   */
  hasPermission(permission: string, userEmail?: string): boolean {
    const permissions = this.getAdminPermissions(userEmail);
    return permissions.includes(permission);
  }

  /**
   * Get all admin emails (for display purposes)
   */
  getAdminEmails(): string[] {
    return [...this.ADMIN_EMAILS];
  }

  /**
   * Check if user can upload procedure videos
   */
  canUploadProcedureVideos(userEmail?: string): boolean {
    return this.hasPermission('procedure-video-upload', userEmail);
  }

  /**
   * Check if user can manage announcements
   */
  canManageAnnouncements(userEmail?: string): boolean {
    return this.hasPermission('announcement-management', userEmail);
  }
}

// Export singleton instance
export const adminService = new AdminService();
export type { AdminUser };