import React from 'react';
import { OrderManagementService } from './OrderManagementService';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Browser } from '@capacitor/browser';
import { Share } from '@capacitor/share';
import { toast } from '@/components/ui/use-toast';

interface DownloadableFile {
  id: string;
  name: string;
  description: string;
  fileUrl: string;
  fileSize: string;
  fileType: 'pdf' | 'zip' | 'epub' | 'mp3';
}

// Digital download files mapping
export const downloadableFiles: Record<string, DownloadableFile> = {
  flashcards_pro: {
    id: 'flashcards_pro',
    name: 'ECG Mastery Flashcards Pack (Pro)',
    description: 'Complete flashcard deck with 200+ ECG patterns',
    fileUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-flashcards-pro-pack.pdf?alt=media&token=25b8f37a-4cae-4c8d-ab20-232200a750f1',
    fileSize: '25 MB',
    fileType: 'pdf'
  },
  bls_acls_bundle: {
    id: 'bls_acls_bundle',
    name: 'BLS + ACLS ECG Algorithm Bundle',
    description: 'Comprehensive algorithm reference guide',
    fileUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/bls-acls-algorithms-bundle.pdf?alt=media&token=3a810d02-6e99-43e9-9f10-fadb690aea1a',
    fileSize: '18 MB',
    fileType: 'pdf'
  },
  pocket_book: {
    id: 'pocket_book',
    name: 'ECGKID Pocket Book (PDF)',
    description: 'Handy pocket reference for ECG interpretation',
    fileUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-pocket-reference-book.pdf?alt=media&token=0420e530-27b3-474c-8bbe-aea75df029e7',
    fileSize: '45 MB',
    fileType: 'pdf'
  },
  case_scenarios: {
    id: 'case_scenarios',
    name: '25 ECG Clinical Case Scenarios',
    description: 'Real-world clinical cases with detailed analysis',
    fileUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/clinical-case-scenarios-pack.pdf?alt=media&token=b8f3e115-7f13-4ae6-8b3e-8e1505e67623',
    fileSize: '30 MB',
    fileType: 'pdf'
  },
  microlearning_pack: {
    id: 'microlearning_pack',
    name: 'ECG Microlearning Study Pack',
    description: 'Comprehensive PDF with bite-sized learning modules',
    fileUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/microlearning_pack.pdf?alt=media&token=25739b4c-ccb7-454f-ae5f-a86706271d66',
    fileSize: '15 MB',
    fileType: 'pdf'
  },
  journal_pages: {
    id: 'journal_pages',
    name: 'ECG Journal Pages & Trackers (PDF)',
    description: 'Printable study journal and progress trackers',
    fileUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/medical-journal-template-pages.pdf?alt=media&token=5d57ef2b-a2a0-4b58-9eb8-aacb3199fa0e',
    fileSize: '8 MB',
    fileType: 'pdf'
  },
  axis_guide: {
    id: 'axis_guide',
    name: '12-Lead Placement & Axis Guide',
    description: 'Visual guide for electrode placement and axis interpretation',
    fileUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-axis-determination-guide.pdf?alt=media&token=f765379f-9da4-421c-8b13-de5e22e1fdc0',
    fileSize: '12 MB',
    fileType: 'pdf'
  },
  bonus_quiz: {
    id: 'bonus_quiz',
    name: 'Weekly Bonus Quiz Pack',
    description: 'Extra practice questions updated weekly',
    fileUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/weekly-bonus-quiz-pack.pdf?alt=media&token=9546c361-fa92-4ec0-8f80-c2d3e4c68435',
    fileSize: '5 MB',
    fileType: 'pdf'
  }
};

// Download service functions
export class DownloadService {
  
  /**
   * Trigger file download with history tracking
   */
  static async downloadFile(itemId: string): Promise<{ success: boolean; message: string }> {
    const file = downloadableFiles[itemId];
    
    if (!file) {
      return { 
        success: false, 
        message: 'File not found. Please contact support.' 
      };
    }

    try {
      if (Capacitor.isNativePlatform()) {
        // Android: Use Browser to open download URL
        // This triggers the native Android download manager
        console.log('🔽 Starting Android download:', file.name);
        
        // Show toast notification
        toast({
          title: "Download Starting",
          description: `${file.name} will be saved to your Downloads folder`,
          duration: 3000,
        });
        
        // Open URL in browser which triggers Android's download manager
        await Browser.open({ 
          url: file.fileUrl,
          presentationStyle: 'popover',
          toolbarColor: '#3B82F6'
        });
        
        // Track download and history
        this.trackDownload(file);
        await this.recordDownloadHistory(file);
        
        // Add to My Downloads folder for easy access
        try {
          const { addToDownloadHistory } = await import('../components/DownloadsComponent');
          addToDownloadHistory({
            id: `service_${itemId}_${Date.now()}`,
            name: file.name,
            fileSize: file.fileSize,
            description: file.description,
            category: 'Digital Products',
            downloadUrl: file.fileUrl
          });
        } catch (error) {
          console.warn('Failed to add to downloads folder:', error);
        }
        
        return { 
          success: true, 
          message: `${file.name} download started! Check your Downloads folder.` 
        };
      } else {
        // Web: Traditional download
        const link = document.createElement('a');
        link.href = file.fileUrl;
        link.download = this.getDownloadFileName(file);
        link.style.display = 'none';
        
        // Add to DOM and trigger download
        document.body.appendChild(link);
        link.click();
        
        // Clean up
        setTimeout(() => {
          document.body.removeChild(link);
        }, 100);
        
        // Track download in analytics and history
        this.trackDownload(file);
        await this.recordDownloadHistory(file);
        
        // Add to My Downloads folder for easy access
        try {
          const { addToDownloadHistory } = await import('../components/DownloadsComponent');
          addToDownloadHistory({
            id: `service_${itemId}_${Date.now()}`,
            name: file.name,
            fileSize: file.fileSize,
            description: file.description,
            category: 'Digital Products',
            downloadUrl: file.fileUrl
          });
        } catch (error) {
          console.warn('Failed to add to downloads folder:', error);
        }
        
        return { 
          success: true, 
          message: `${file.name} download started! Check Downloads folder.` 
        };
      }
      
    } catch (error) {
      console.error('Download failed:', error);
      return { 
        success: false, 
        message: 'Download failed. Please try again or contact support.' 
      };
    }
  }

  /**
   * Record download in user's history
   */
  private static async recordDownloadHistory(file: DownloadableFile): Promise<void> {
    try {
      await OrderManagementService.recordDigitalDownload(
        file.id,
        file.name,
        file.fileSize,
        file.fileType,
        file.fileUrl
      );
      console.log('📥 Download recorded in history:', file.name);
    } catch (error) {
      console.warn('Failed to record download history:', error);
      // Don't fail the download if history recording fails
    }
  }
  
  /**
   * Get formatted download filename
   */
  private static getDownloadFileName(file: DownloadableFile): string {
    const timestamp = new Date().toISOString().split('T')[0];
    const cleanName = file.name
      .replace(/[^a-zA-Z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .toLowerCase();
    
    return `ecgkid-${cleanName}-${timestamp}.${file.fileType}`;
  }
  
  /**
   * Track download for analytics
   */
  private static trackDownload(file: DownloadableFile): void {
    // Track download event
    console.log(`📥 Download tracked: ${file.name} (${file.fileSize})`);
    
    // Could integrate with analytics service here
    try {
      if (typeof (window as any).gtag !== 'undefined') {
        (window as any).gtag('event', 'download', {
          event_category: 'Digital Product',
          event_label: file.name,
          file_type: file.fileType,
          file_size: file.fileSize
        });
      }
    } catch (error) {
      console.warn('Analytics tracking failed:', error);
    }
  }
  
  /**
   * Check if file exists (for development)
   */
  static async checkFileExists(itemId: string): Promise<boolean> {
    const file = downloadableFiles[itemId];
    if (!file) return false;
    
    try {
      const response = await fetch(file.fileUrl, { method: 'HEAD' });
      return response.ok;
    } catch {
      // In development, files might not exist
      console.warn(`📁 File not found: ${file.fileUrl} (this is normal in development)`);
      return false;
    }
  }
  
  /**
   * Get file info for display
   */
  static getFileInfo(itemId: string): DownloadableFile | null {
    return downloadableFiles[itemId] || null;
  }
  
  /**
   * Simulate download for development/demo
   */
  static simulateDownload(itemId: string): { success: boolean; message: string } {
    const file = downloadableFiles[itemId];
    
    if (!file) {
      return { 
        success: false, 
        message: 'File not found.' 
      };
    }
    
    console.log(`🎭 DEMO: Simulating download of ${file.name}`);
    
    return { 
      success: true, 
      message: `Demo: ${file.name} would download here! (${file.fileSize})` 
    };
  }
}

export default DownloadService;
