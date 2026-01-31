/**
 * Firebase Storage URL utilities for digital product downloads
 * Handles both web and Android (Capacitor) downloads
 */

import { Capacitor } from '@capacitor/core';
import { CapacitorHttp, HttpResponse } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { Share } from '@capacitor/share';

export class FirebaseStorageUrlHelper {
  /**
   * Convert any storage URL format to proper Firebase Storage download URL with token
   */
  static normalizeStorageUrl(url: string): string {
    if (!url) return '';
    
    // If already has alt=media, return as-is
    if (url.includes('alt=media')) {
      return url;
    }
    
    // Convert storage.googleapis.com to firebasestorage.googleapis.com format
    if (url.includes('storage.googleapis.com')) {
      // Extract bucket and path
      const match = url.match(/storage\.googleapis\.com\/([^/]+)\/(.+)/);
      if (match) {
        const [, bucket, path] = match;
        return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(path)}?alt=media`;
      }
    }
    
    // If it's already firebasestorage.googleapis.com but no alt=media
    if (url.includes('firebasestorage.googleapis.com/v0/b/')) {
      return url.includes('?') ? `${url}&alt=media` : `${url}?alt=media`;
    }
    
    return url;
  }

  /**
   * Get download URL with proper format for platform (web or Android)
   */
  static getDownloadUrl(firestoreUrl: string): string {
    return this.normalizeStorageUrl(firestoreUrl);
  }

  /**
   * Download file using CapacitorHttp for Android, fetch for web
   */
  static async downloadFile(url: string, filename: string): Promise<{ success: boolean; message: string; blob?: Blob }> {
    const downloadUrl = this.normalizeStorageUrl(url);
    
    try {
      if (Capacitor.isNativePlatform()) {
        // Use CapacitorHttp for Android
        console.log('📱 Android download via CapacitorHttp:', downloadUrl);
        
        const response: HttpResponse = await CapacitorHttp.get({
          url: downloadUrl,
          responseType: 'blob'
        });

        if (response.status === 200) {
          return {
            success: true,
            message: 'Download successful',
            blob: response.data
          };
        } else {
          throw new Error(`HTTP ${response.status}: Download failed`);
        }
      } else {
        // Use fetch for web
        console.log('🌐 Web download via fetch:', downloadUrl);
        
        const response = await fetch(downloadUrl);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const blob = await response.blob();
        return {
          success: true,
          message: 'Download successful',
          blob
        };
      }
    } catch (error) {
      console.error('❌ Download failed:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Download failed'
      };
    }
  }

  /**
   * Trigger browser download or share on Android
   */
  static async triggerDownload(url: string, filename: string): Promise<void> {
    const downloadUrl = this.normalizeStorageUrl(url);
    
    console.log('📥 triggerDownload called:', {
      isNative: Capacitor.isNativePlatform(),
      platform: Capacitor.getPlatform(),
      originalUrl: url,
      normalizedUrl: downloadUrl,
      filename
    });
    
    if (Capacitor.isNativePlatform()) {
      // Android/iOS: Download file using native HTTP and save to device
      try {
        console.log('📱 Starting native file download:', downloadUrl);
        
        // Use CapacitorHttp to download the file
        const response = await CapacitorHttp.get({
          url: downloadUrl,
          responseType: 'blob' // Get as blob for proper file handling
        });
        
        console.log('📱 File downloaded, response type:', typeof response.data);
        
        // Convert blob to base64 for Capacitor Filesystem
        let base64Data: string;
        if (typeof response.data === 'string') {
          // Already base64 or text
          base64Data = response.data;
        } else {
          // Convert blob/arraybuffer to base64
          const blob = new Blob([response.data]);
          base64Data = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const base64 = (reader.result as string).split(',')[1];
              resolve(base64);
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
        }
        
        // Import Filesystem dynamically to avoid issues
        const { Filesystem, Directory } = await import('@capacitor/filesystem');
        
        // Save to Downloads directory
        const result = await Filesystem.writeFile({
          path: filename,
          data: base64Data,
          directory: Directory.Documents, // Use Documents as Downloads may not be accessible
          recursive: true
        });
        
        console.log('✅ File saved to device:', result.uri);
        
        // Try to open the file with Share API
        try {
          await Share.share({
            title: 'Download Complete',
            text: `${filename} has been downloaded`,
            url: result.uri,
            dialogTitle: 'Open or Share File'
          });
        } catch (shareError) {
          console.log('⚠️ Share dialog not opened, but file is saved:', result.uri);
        }
        
        return;
      } catch (nativeError) {
        console.error('❌ Native download failed:', nativeError);
        
        // Fallback: Try opening in browser
        try {
          console.log('📱 Fallback: Opening in browser...');
          await Browser.open({ 
            url: downloadUrl,
            windowName: '_blank'
          });
          console.log('✅ Browser opened successfully');
          return;
        } catch (browserError) {
          console.error('❌ Browser fallback failed:', browserError);
          throw new Error('Could not download file. Please check your internet connection and try again.');
        }
      }
    } else {
      // Web: Trigger download
      try {
        console.log('🌐 Web download triggered');
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = filename;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        setTimeout(() => {
          document.body.removeChild(link);
        }, 100);
        console.log('✅ Web download link clicked');
      } catch (webError) {
        console.error('❌ Web download failed:', webError);
        // Fallback: Just open in new tab
        window.open(downloadUrl, '_blank');
      }
    }
  }
}
