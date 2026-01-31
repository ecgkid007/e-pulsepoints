/**
 * Utility to clear event cache and force reload fresh data
 * Use this when day images are not showing up
 */

export const clearEventCache = () => {
  try {
    console.log('🗑️ Clearing event cache...');
    
    // Clear all event-related localStorage keys
    localStorage.removeItem('simple_events_data');
    localStorage.removeItem('simple_events_version');
    localStorage.removeItem('simple_user_progress');
    
    console.log('✅ Event cache cleared! Reload the page to see fresh data.');
    
    // Force page reload
    window.location.reload();
  } catch (error) {
    console.error('❌ Failed to clear cache:', error);
  }
};

// Verify event images are present
export const verifyEventImages = async () => {
  try {
    console.log('🔍 Verifying event images...');
    const { simpleEventsService } = await import('@/services/simpleEventsService');
    const result = simpleEventsService.verifyDayImages();
    
    if (result.missing > 0) {
      console.warn(`❌ Found ${result.missing} missing images out of ${result.total} total days`);
      console.log('💡 Try running clearEventCache() to fix this issue');
    }
    
    return result;
  } catch (error) {
    console.error('❌ Failed to verify images:', error);
  }
};

// Add to window for easy console access
if (typeof window !== 'undefined') {
  (window as any).clearEventCache = clearEventCache;
  (window as any).verifyEventImages = verifyEventImages;
  console.log('💡 TIP: Run clearEventCache() or verifyEventImages() in console to debug event images');
}
