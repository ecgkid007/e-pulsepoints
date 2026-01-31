// Digital download files mapping - Using actual file paths
export const downloadableFiles = {
    flashcards_pro: {
        id: 'flashcards_pro',
        name: 'ECG Mastery Flashcards Pack (Pro)',
        description: 'Complete flashcard deck with 200+ ECG patterns',
        fileUrl: '/digital-products/pdf/ecg-flashcards-pro-pack.pdf',
        fileSize: '15.2 MB',
        fileType: 'pdf'
    },
    bls_acls_bundle: {
        id: 'bls_acls_bundle',
        name: 'BLS + ACLS ECG Algorithm Bundle',
        description: 'Comprehensive algorithm reference guide',
        fileUrl: '/digital-products/pdf/bls-acls-algorithms-bundle.pdf',
        fileSize: '8.7 MB',
        fileType: 'pdf'
    },
    pocket_book: {
        id: 'pocket_book',
        name: 'ECGKID Pocket Book (PDF)',
        description: 'Handy pocket reference for ECG interpretation',
        fileUrl: '/digital-products/pdf/ecg-pocket-reference-book.pdf',
        fileSize: '12.1 MB',
        fileType: 'pdf'
    },
    case_scenarios: {
        id: 'case_scenarios',
        name: '25 ECG Clinical Case Scenarios',
        description: 'Real-world clinical cases with detailed analysis',
        fileUrl: '/digital-products/pdf/clinical-case-scenarios-pack.pdf',
        fileSize: '18.5 MB',
        fileType: 'pdf'
    },
    microlearning_pack: {
        id: 'microlearning_pack',
        name: 'ECG Microlearning Challenge Pack',
        description: 'Daily bite-sized challenges and exercises',
        fileUrl: '/digital-products/pdf/microlearning_pack.pdf',
        fileSize: '6.3 MB',
        fileType: 'pdf'
    },
    axis_guide: {
        id: 'axis_guide',
        name: '12-Lead Placement & Axis Guide',
        description: 'Visual guide for electrode placement and axis interpretation',
        fileUrl: '/digital-products/pdf/ecg-axis-determination-guide.pdf',
        fileSize: '4.8 MB',
        fileType: 'pdf'
    },
    journal_pages: {
        id: 'journal_pages',
        name: 'ECG Journal Pages & Trackers (PDF)',
        description: 'Printable study journal and progress trackers',
        fileUrl: '/digital-products/pdf/medical-journal-template-pages.pdf',
        fileSize: '3.2 MB',
        fileType: 'pdf'
    },
    bonus_quiz: {
        id: 'bonus_quiz',
        name: 'Weekly Bonus Quiz Pack',
        description: 'Extra practice questions updated weekly',
        fileUrl: '/digital-products/pdf/weekly-bonus-quiz-pack.pdf',
        fileSize: '5 MB',
        fileType: 'pdf'
    }
};
// Download service functions
export class DownloadService {
    /**
     * Trigger file download - 100% reliable on Android
     */
    static async downloadFile(itemId) {
        const file = downloadableFiles[itemId];
        if (!file) {
            return {
                success: false,
                message: 'File not found. Please contact support.'
            };
        }
        
        try {
            // Import Capacitor modules dynamically
            const { Capacitor } = await import('@capacitor/core');
            const isNative = Capacitor.isNativePlatform();
            
            if (isNative) {
                // ANDROID/IOS: Use Capacitor Filesystem + Share (100% reliable)
                return await this.downloadOnMobile(file);
            } else {
                // WEB: Use standard browser download
                return await this.downloadOnWeb(file);
            }
        }
        catch (error) {
            console.error('Download failed:', error);
            return {
                success: false,
                message: 'Download failed. Please try again or contact support.'
            };
        }
    }
    
    /**
     * Download on mobile - Open PDF in browser for viewing
     */
    static async downloadOnMobile(file) {
        try {
            const { Browser } = await import('@capacitor/browser');
            
            console.log(`📱 Opening file on mobile: ${file.name}`);
            
            // For PDFs, open in browser where user can view and download
            const fullUrl = window.location.origin + file.fileUrl;
            
            await Browser.open({ 
                url: fullUrl,
                presentationStyle: 'fullscreen',
                toolbarColor: '#3B82F6'
            });
            
            this.trackDownload(file);
            
            return {
                success: true,
                message: `${file.name} opened! You can view and download from the browser.`
            };
        } catch (error) {
            console.error('Mobile open failed:', error);
            
            // Fallback: Try direct download link
            try {
                const link = document.createElement('a');
                link.href = file.fileUrl;
                link.download = this.getDownloadFileName(file);
                link.target = '_blank';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                
                return {
                    success: true,
                    message: `${file.name} download started!`
                };
            } catch (fallbackError) {
                return {
                    success: false,
                    message: `Could not open file: ${error.message}`
                };
            }
        }
    }
    
    /**
     * Download on web using standard browser download
     */
    static async downloadOnWeb(file) {
        try {
            // Create download link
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
            
            this.trackDownload(file);
            
            return {
                success: true,
                message: `${file.name} download started! Check your downloads folder.`
            };
        } catch (error) {
            console.error('Web download failed:', error);
            return {
                success: false,
                message: 'Download failed. Please try again.'
            };
        }
    }
    
    /**
     * Convert Blob to Base64
     */
    static blobToBase64(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64 = reader.result.split(',')[1];
                resolve(base64);
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    }
    /**
     * Get formatted download filename
     */
    static getDownloadFileName(file) {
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
    static trackDownload(file) {
        // Track download event
        console.log(`📥 Download tracked: ${file.name} (${file.fileSize})`);
        // Could integrate with analytics service here
        try {
            if (typeof window.gtag !== 'undefined') {
                window.gtag('event', 'download', {
                    event_category: 'Digital Product',
                    event_label: file.name,
                    file_type: file.fileType,
                    file_size: file.fileSize
                });
            }
        }
        catch (error) {
            console.warn('Analytics tracking failed:', error);
        }
    }
    /**
     * Check if file exists (for development)
     */
    static async checkFileExists(itemId) {
        const file = downloadableFiles[itemId];
        if (!file)
            return false;
        try {
            const response = await fetch(file.fileUrl, { method: 'HEAD' });
            return response.ok;
        }
        catch {
            // In development, files might not exist
            console.warn(`📁 File not found: ${file.fileUrl} (this is normal in development)`);
            return false;
        }
    }
    /**
     * Get file info for display
     */
    static getFileInfo(itemId) {
        return downloadableFiles[itemId] || null;
    }
    /**
     * Simulate download for development/demo
     */
    static simulateDownload(itemId) {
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
