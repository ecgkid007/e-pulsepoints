// Utility to handle ECG image paths in development and production
export function getECGImagePath(imagePath: string): string {
  if (!imagePath) return '';
  
  // If it's already a Firebase URL, return as-is
  if (imagePath.includes('firebase') || imagePath.includes('https://')) {
    return imagePath;
  }
  
  // For local images, ensure proper path format
  if (imagePath.startsWith('/ecg/')) {
    // In development, Vite serves public assets from root
    // In production, assets are served from the built dist folder
    return imagePath;
  }
  
  // If path doesn't start with /ecg/, add it
  if (!imagePath.startsWith('/')) {
    return `/${imagePath}`;
  }
  
  return imagePath;
}

// Test image accessibility
export async function testImageAccessibility(imagePath: string): Promise<boolean> {
  try {
    const fullPath = getECGImagePath(imagePath);
    const response = await fetch(fullPath, { method: 'HEAD' });
    return response.ok;
  } catch (error) {
    console.warn('Image accessibility test failed:', error);
    return false;
  }
}

// Create fallback image URL for testing
export function createFallbackImageUrl(): string {
  // Create a simple 1x1 pixel image data URL for testing
  return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAwIiBoZWlnaHQ9IjYwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjYwMCIgZmlsbD0iIzMzMzMzMyIvPgogIDx0ZXh0IHg9IjQwMCIgeT0iMjgwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IndoaXRlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5FQ0cgSW1hZ2UgTm90IEF2YWlsYWJsZTwvdGV4dD4KICA8dGV4dCB4PSI0MDAiIHk9IjMyMCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE2IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5EZXZlbG9wbWVudCBNb2RlPC90ZXh0Pgo8L3N2Zz4=';
}

export default {
  getECGImagePath,
  testImageAccessibility,
  createFallbackImageUrl
};