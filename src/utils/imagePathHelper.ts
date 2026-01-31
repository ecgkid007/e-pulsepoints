/**
 * Image Path Helper
 * Ensures images are correctly loaded from Firebase Storage or public folder
 */

import React from 'react';

/**
 * Resolves image paths to work in both dev and production
 * @param imagePath - The original image path (can be Firebase URL or local path)
 * @returns Resolved image path
 */
export function resolveImagePath(imagePath: string | undefined | null): string {
  if (!imagePath) {
    return '/placeholder.svg'; // Fallback placeholder
  }

  // If it's already a full URL (Firebase Storage or other CDN), return as-is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }

  // If it starts with /, it's a public folder path - return as-is
  // Vite/Capacitor will handle it correctly
  if (imagePath.startsWith('/')) {
    return imagePath;
  }

  // If it doesn't start with /, prepend /
  return `/${imagePath}`;
}

/**
 * Preloads an image to check if it exists and is accessible
 * @param src - Image source URL
 * @returns Promise that resolves when image loads or rejects on error
 */
export function preloadImage(src: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(src);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

/**
 * Tries multiple image sources and returns the first one that loads successfully
 * @param sources - Array of image URLs to try
 * @param fallback - Fallback image if all sources fail
 * @returns Promise with the first working image URL
 */
export async function resolveImageWithFallback(
  sources: string[],
  fallback: string = '/placeholder.svg'
): Promise<string> {
  for (const source of sources) {
    try {
      await preloadImage(resolveImagePath(source));
      return resolveImagePath(source);
    } catch (error) {
      console.warn(`Image not found: ${source}`);
      continue;
    }
  }
  
  console.warn('All image sources failed, using fallback');
  return fallback;
}

/**
 * Component that handles image loading with fallback
 */
export interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  fallbackSrc?: string;
}

export function SafeImage({ src, fallbackSrc = '/placeholder.svg', alt, ...props }: SafeImageProps) {
  const [imageSrc, setImageSrc] = React.useState<string>(resolveImagePath(src));
  const [isError, setIsError] = React.useState(false);

  React.useEffect(() => {
    setImageSrc(resolveImagePath(src));
    setIsError(false);
  }, [src]);

  const handleError = () => {
    if (!isError) {
      console.warn(`Image failed to load: ${src}`);
      setImageSrc(fallbackSrc);
      setIsError(true);
    }
  };

  return React.createElement('img', {
    ...props,
    src: imageSrc,
    alt: alt,
    onError: handleError
  });
}
