/**
 * Image Sharing Utilities
 * Reusable functions for generating and sharing achievement and quiz result images
 */

import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export interface ShareImageData {
  type: 'achievement' | 'quiz' | 'video-quiz';
  title: string;
  subtitle?: string;
  description: string;
  username: string;
  rarity?: 'common' | 'rare' | 'epic' | 'legendary';
  score?: {
    correct: number;
    total: number;
    percentage: number;
  };
  category?: string;
  mode?: string;
  xpEarned?: number;
  gemsEarned?: number;
  badge?: {
    icon: string;
    color: string;
  };
  ecgImage?: string; // ECG image URL for quiz results
  questionText?: string; // The quiz question text
  correctAnswer?: string; // The correct answer for educational value
}

/**
 * Download and convert image to data URL (for Firestore images)
 */
const downloadImageAsDataUrl = async (imageUrl: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous'; // Handle CORS for Firebase Storage
    
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      } catch (error) {
        console.error('Error converting image to data URL:', error);
        reject(error);
      }
    };
    
    img.onerror = () => {
      console.error('Failed to load ECG image:', imageUrl);
      reject(new Error('Failed to load image'));
    };
    
    img.src = imageUrl;
  });
};

/**
 * Generate a shareable image for achievements or quiz results
 */
export const generateShareImage = async (data: ShareImageData): Promise<string> => {
  return new Promise(async (resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    // Increase height for quiz cards with ECG images
    canvas.height = data.type === 'achievement' ? 1400 : 
                   data.ecgImage ? 1800 : 1600;
    const ctx = canvas.getContext('2d')!;

    try {
      // Download ECG image if present
      let ecgImageData: string | null = null;
      if (data.ecgImage) {
        try {
          ecgImageData = await downloadImageAsDataUrl(data.ecgImage);
        } catch (error) {
          console.warn('Failed to download ECG image, continuing without it:', error);
        }
      }

      // Background gradient based on content type
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      
      if (data.type === 'achievement') {
        // Achievement: Golden gradient
        if (data.rarity === 'legendary') {
          gradient.addColorStop(0, '#ffd700');
          gradient.addColorStop(0.5, '#ffb347');
          gradient.addColorStop(1, '#ff8c00');
        } else if (data.rarity === 'epic') {
          gradient.addColorStop(0, '#8b5cf6');
          gradient.addColorStop(0.5, '#a855f7');
          gradient.addColorStop(1, '#c084fc');
        } else if (data.rarity === 'rare') {
          gradient.addColorStop(0, '#3b82f6');
          gradient.addColorStop(0.5, '#6366f1');
          gradient.addColorStop(1, '#8b5cf6');
        } else {
          gradient.addColorStop(0, '#6b7280');
          gradient.addColorStop(0.5, '#9ca3af');
          gradient.addColorStop(1, '#d1d5db');
        }
      } else {
        // Quiz: Professional medical gradient
        gradient.addColorStop(0, '#059669');
        gradient.addColorStop(0.5, '#0d9488');
        gradient.addColorStop(1, '#0f766e');
      }
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Add pattern overlay
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      for (let i = 0; i < 60; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        ctx.beginPath();
        ctx.arc(x, y, Math.random() * 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // White content container
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      const containerY = 80;
      const containerHeight = canvas.height - 160;
      ctx.roundRect(80, containerY, canvas.width - 160, containerHeight, 30);
      ctx.fill();

      // Header section
      ctx.fillStyle = '#1f2937';
      ctx.font = 'bold 56px Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('E-Pulsepoints', 140, containerY + 80);
      
      ctx.fillStyle = '#6366f1';
      ctx.font = '28px Arial, sans-serif';
      ctx.fillText('ECG Learning Platform', 140, containerY + 125);

      let currentY = containerY + 200;

      // Content type header with icon
      ctx.fillStyle = data.type === 'achievement' ? '#f59e0b' : '#059669';
      ctx.font = 'bold 42px Arial, sans-serif';
      ctx.textAlign = 'center';
      
      const typeTitle = data.type === 'achievement' ? '🏆 ACHIEVEMENT UNLOCKED!' : 
                       data.type === 'video-quiz' ? '🎥 VIDEO QUIZ COMPLETED!' :
                       '🧠 ECG QUIZ COMPLETED!';
      
      ctx.fillText(typeTitle, canvas.width / 2, currentY);
      currentY += 80;

      // Main title
      ctx.fillStyle = '#111827';
      ctx.font = 'bold 48px Arial, sans-serif';
      ctx.textAlign = 'center';
      
      // Word wrap for title
      const words = data.title.split(' ');
      let line = '';
      const maxWidth = canvas.width - 200;
      
      words.forEach((word) => {
        const testLine = line + word + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && line !== '') {
          ctx.fillText(line.trim(), canvas.width / 2, currentY);
          line = word + ' ';
          currentY += 60;
        } else {
          line = testLine;
        }
      });
      if (line.trim()) {
        ctx.fillText(line.trim(), canvas.width / 2, currentY);
        currentY += 80;
      }

      // Subtitle (if exists)
      if (data.subtitle) {
        ctx.fillStyle = '#6b7280';
        ctx.font = '32px Arial, sans-serif';
        ctx.fillText(data.subtitle, canvas.width / 2, currentY);
        currentY += 60;
      }

      // Description
      ctx.fillStyle = '#374151';
      ctx.font = '28px Arial, sans-serif';
      ctx.textAlign = 'center';
      
      const descWords = data.description.split(' ');
      line = '';
      
      descWords.forEach((word) => {
        const testLine = line + word + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && line !== '') {
          ctx.fillText(line.trim(), canvas.width / 2, currentY);
          line = word + ' ';
          currentY += 40;
          if (currentY > canvas.height - 300) return; // Stop if running out of space
        } else {
          line = testLine;
        }
      });
      if (line.trim() && currentY < canvas.height - 300) {
        ctx.fillText(line.trim(), canvas.width / 2, currentY);
        currentY += 60;
      }

      // Stats section
      if (data.score || data.xpEarned || data.gemsEarned) {
        currentY += 40;
        
        // Stats container
        const statsContainerY = currentY;
        const statsHeight = 140;
        ctx.fillStyle = '#f9fafb';
        ctx.roundRect(140, statsContainerY, canvas.width - 280, statsHeight, 20);
        ctx.fill();
        
        // Stats border
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 2;
        ctx.roundRect(140, statsContainerY, canvas.width - 280, statsHeight, 20);
        ctx.stroke();

        currentY += 50;

        // Score (if quiz)
        if (data.score) {
          const scoreText = `${data.score.correct}/${data.score.total} Correct (${data.score.percentage}%)`;
          ctx.fillStyle = data.score.percentage >= 80 ? '#059669' : 
                          data.score.percentage >= 60 ? '#d97706' : '#dc2626';
          ctx.font = 'bold 36px Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(scoreText, canvas.width / 2, currentY);
          currentY += 45;
        }

        // XP and Gems
        if (data.xpEarned || data.gemsEarned) {
          ctx.fillStyle = '#6b7280';
          ctx.font = '28px Arial, sans-serif';
          ctx.textAlign = 'center';
          
          let rewardText = '';
          if (data.xpEarned && data.gemsEarned) {
            rewardText = `+${data.xpEarned} XP • +${data.gemsEarned} Gems`;
          } else if (data.xpEarned) {
            rewardText = `+${data.xpEarned} XP Earned`;
          } else if (data.gemsEarned) {
            rewardText = `+${data.gemsEarned} Gems Earned`;
          }
          
          if (rewardText) {
            ctx.fillText(rewardText, canvas.width / 2, currentY);
          }
        }

        currentY = statsContainerY + statsHeight + 50;
      }

      // ECG Image and Question Context (for quiz types with ECG images)
      if (ecgImageData && (data.type === 'quiz' || data.type === 'video-quiz')) {
        const ecgContainerY = currentY + 20;
        const ecgContainerHeight = 350;
        
        // ECG Container Background
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.roundRect(100, ecgContainerY, canvas.width - 200, ecgContainerHeight, 15);
        ctx.fill();
        ctx.stroke();
        
        // ECG Container Header
        ctx.fillStyle = '#1e40af';
        ctx.font = 'bold 24px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('📊 ECG Analysis', canvas.width / 2, ecgContainerY + 35);
        
        // Draw ECG Image
        const ecgImg = new Image();
        ecgImg.onload = () => {
          try {
            const imgX = 140;
            const imgY = ecgContainerY + 50;
            const maxImgWidth = canvas.width - 280;
            const maxImgHeight = 180;
            
            // Calculate aspect ratio preserving dimensions
            const imgAspect = ecgImg.width / ecgImg.height;
            let imgWidth = maxImgWidth;
            let imgHeight = maxImgWidth / imgAspect;
            
            if (imgHeight > maxImgHeight) {
              imgHeight = maxImgHeight;
              imgWidth = maxImgHeight * imgAspect;
            }
            
            // Center the image horizontally
            const centeredX = (canvas.width - imgWidth) / 2;
            
            ctx.drawImage(ecgImg, centeredX, imgY, imgWidth, imgHeight);
            
            // Question text (if available)
            if (data.questionText) {
              ctx.fillStyle = '#374151';
              ctx.font = '20px Arial, sans-serif';
              ctx.textAlign = 'center';
              
              const questionY = imgY + imgHeight + 30;
              const questionWords = data.questionText.split(' ');
              let questionLine = '';
              const maxQuestionWidth = maxImgWidth;
              let questionCurrentY = questionY;
              
              questionWords.forEach((word) => {
                const testLine = questionLine + word + ' ';
                const metrics = ctx.measureText(testLine);
                if (metrics.width > maxQuestionWidth && questionLine !== '') {
                  ctx.fillText(questionLine.trim(), canvas.width / 2, questionCurrentY);
                  questionLine = word + ' ';
                  questionCurrentY += 25;
                } else {
                  questionLine = testLine;
                }
              });
              if (questionLine.trim()) {
                ctx.fillText(questionLine.trim(), canvas.width / 2, questionCurrentY);
              }
            }
            
            // Correct answer (if available)
            if (data.correctAnswer) {
              ctx.fillStyle = '#059669';
              ctx.font = 'bold 18px Arial, sans-serif';
              ctx.textAlign = 'center';
              const answerY = ecgContainerY + ecgContainerHeight - 25;
              ctx.fillText(`✓ Answer: ${data.correctAnswer}`, canvas.width / 2, answerY);
            }
            
            // Continue with the rest of the image generation...
            finishImageGeneration();
          } catch (error) {
            console.error('Error drawing ECG image:', error);
            finishImageGeneration();
          }
        };
        ecgImg.src = ecgImageData;
        
        // Update currentY to account for ECG container
        currentY = ecgContainerY + ecgContainerHeight + 30;
        
        // Define finish function to avoid code duplication
        const finishImageGeneration = () => {
          try {
            completeImageGeneration();
          } catch (error) {
            reject(error);
          }
        };
        
        // Don't continue immediately - wait for image load
        return;
      }
      
      // Continue with non-ECG rendering
      completeImageGeneration();
      
      function completeImageGeneration() {
        try {

      // Category/Mode info
      if (data.category || data.mode) {
        ctx.fillStyle = '#6366f1';
        ctx.font = 'bold 24px Arial, sans-serif';
        ctx.textAlign = 'center';
        const modeText = data.mode ? `Mode: ${data.mode}` : '';
        const categoryText = data.category ? `Category: ${data.category}` : '';
        const infoText = [modeText, categoryText].filter(Boolean).join(' • ');
        if (infoText) {
          ctx.fillText(infoText, canvas.width / 2, currentY);
          currentY += 50;
        }
      }

      // Rarity badge (for achievements)
      if (data.type === 'achievement' && data.rarity) {
        const rarityColors = {
          common: '#6b7280',
          rare: '#3b82f6',
          epic: '#8b5cf6',
          legendary: '#f59e0b'
        };
        
        ctx.fillStyle = rarityColors[data.rarity];
        ctx.font = 'bold 24px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${data.rarity.toUpperCase()} ACHIEVEMENT`, canvas.width / 2, currentY);
        currentY += 50;
      }

      // User attribution
      ctx.fillStyle = '#9ca3af';
      ctx.font = 'italic 32px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Achieved by ${data.username}`, canvas.width / 2, canvas.height - 200);

      // Footer with app branding
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(80, canvas.height - 140, canvas.width - 160, 60);
      
      ctx.fillStyle = '#6366f1';
      ctx.font = 'bold 36px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🔗 app.ecgkid.com', canvas.width / 2, canvas.height - 98);
      
      ctx.fillStyle = '#8b5cf6';
      ctx.font = '24px Arial, sans-serif';
      ctx.fillText('#ECGLearning #MedicalEducation #Cardiology', canvas.width / 2, canvas.height - 55);

      resolve(canvas.toDataURL('image/png'));
        } catch (error) {
          console.error('Error in completeImageGeneration:', error);
          reject(error);
        }
      }

    } catch (error) {
      console.error('Error generating share image:', error);
      reject(error);
    }
  });
};

/**
 * Download the generated share image
 */
export const downloadShareImage = async (data: ShareImageData): Promise<boolean> => {
  try {
    const dataUrl = await generateShareImage(data);
    
    const timestamp = Date.now();
    const filename = data.type === 'achievement' 
      ? `ecgkid-achievement-${timestamp}.png`
      : `ecgkid-quiz-result-${timestamp}.png`;
    
    if (Capacitor.isNativePlatform()) {
      // Android: Use Capacitor Filesystem
      const base64Data = dataUrl.split(',')[1];
      
      await Filesystem.writeFile({
        path: filename,
        data: base64Data,
        directory: Directory.Documents
      });
      
      return true;
    } else {
      // Web: Traditional download
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = filename;
      link.click();
      
      return true;
    }
  } catch (error) {
    console.error('Error downloading share image:', error);
    return false;
  }
};

/**
 * Share via native Web Share API (mobile-friendly)
 */
export const shareViaWebAPI = async (data: ShareImageData): Promise<boolean> => {
  try {
    const dataUrl = await generateShareImage(data);
    
    const timestamp = Date.now();
    const filename = data.type === 'achievement' 
      ? `ecgkid-achievement-${timestamp}.png`
      : `ecgkid-quiz-result-${timestamp}.png`;
    
    const shareTitle = data.type === 'achievement' 
      ? `E-Pulsepoints Achievement: ${data.title}`
      : `E-Pulsepoints Quiz: ${data.title}`;
    
    let shareText = '';
    if (data.type === 'achievement') {
      shareText = `Just unlocked a ${data.rarity || 'new'} achievement in E-Pulsepoints: \"${data.title}\"! 🏆\\n\\n${data.description}`;
    } else {
      shareText = `Completed "${data.title}" quiz in E-Pulsepoints! 🧠\nScore: ${data.score?.correct}/${data.score?.total} (${data.score?.percentage}%)`;
    }
    
    shareText += `\n\nJoin me in learning ECG interpretation!\n🔗 app.ecgkid.com\n\n#ECGLearning #MedicalEducation #Cardiology`;

    if (Capacitor.isNativePlatform()) {
      // Android: Use Capacitor Share API
      const base64Data = dataUrl.split(',')[1];
      
      // Save to cache first
      const savedFile = await Filesystem.writeFile({
        path: filename,
        data: base64Data,
        directory: Directory.Cache
      });
      
      await Share.share({
        title: shareTitle,
        text: shareText,
        url: savedFile.uri,
        dialogTitle: 'Share your achievement'
      });
      
      return true;
    } else {
      // Web: Use Web Share API
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], filename, { type: 'image/png' });
      
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: shareTitle,
          text: shareText,
          url: 'https://app.ecgkid.com'
        });
        return true;
      } else {
        // Fallback: Download the image
        await downloadShareImage(data);
        return true;
      }
    }
  } catch (error) {
    console.error('Error sharing via Web API:', error);
    return false;
  }
};

/**
 * Share to specific platforms
 */
export const shareToPlatform = async (data: ShareImageData, platform: 'whatsapp' | 'twitter' | 'linkedin' | 'facebook' | 'instagram'): Promise<boolean> => {
  try {
    const dataUrl = await generateShareImage(data);
    
    const appLink = 'https://app.ecgkid.com';
    let shareText = '';
    
    if (data.type === 'achievement') {
      shareText = `Just unlocked "${data.title}" achievement in E-Pulsepoints! 🏆 ${data.description}`;
    } else {
      shareText = `Completed "${data.title}" ECG quiz! Score: ${data.score?.correct}/${data.score?.total} (${data.score?.percentage}%)`;
    }
    
    shareText += ` 🔗 ${appLink} #ECGLearning #MedicalEducation`;
    
    if (Capacitor.isNativePlatform()) {
      // Android: Save image and use Capacitor Share
      const timestamp = Date.now();
      const filename = data.type === 'achievement' 
        ? `ecgkid-achievement-${timestamp}.png`
        : `ecgkid-quiz-result-${timestamp}.png`;
      
      const base64Data = dataUrl.split(',')[1];
      
      const savedFile = await Filesystem.writeFile({
        path: filename,
        data: base64Data,
        directory: Directory.Cache
      });
      
      await Share.share({
        title: 'E-Pulsepoints',
        text: shareText,
        url: savedFile.uri,
        dialogTitle: `Share to ${platform}`
      });
      
      return true;
    } else {
      // Web: Download and open platform URL
      await downloadShareImage(data);
      
      let url = '';
      
      switch (platform) {
        case 'whatsapp':
          url = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
          break;
        case 'twitter':
          const twitterText = shareText.substring(0, 240); // Twitter limit
          url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(twitterText)}`;
          break;
        case 'linkedin':
          url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(appLink)}&summary=${encodeURIComponent(shareText)}`;
          break;
        case 'facebook':
          url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(appLink)}&quote=${encodeURIComponent(shareText)}`;
          break;
        case 'instagram':
          // Instagram doesn't support URL sharing, just download
          return true;
      }
      
      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
      
      return true;
    }
  } catch (error) {
    console.error(`Error sharing to ${platform}:`, error);
    return false;
  }
};

/**
 * Get appropriate congratulatory message based on performance
 */
export const getPerformanceMessage = (score: { correct: number; total: number; percentage: number }): string => {
  if (score.percentage === 100) {
    return 'Perfect! Outstanding ECG interpretation skills! 🌟';
  } else if (score.percentage >= 90) {
    return 'Excellent! You\'re mastering ECG analysis! 💎';
  } else if (score.percentage >= 80) {
    return 'Great work! Strong ECG knowledge! ⭐';
  } else if (score.percentage >= 70) {
    return 'Good job! Keep practicing those patterns! 📚';
  } else if (score.percentage >= 60) {
    return 'Nice progress! Room to grow in ECG interpretation! 📈';
  } else {
    return 'Keep learning! Every ECG teaches something new! 💪';
  }
};

/**
 * Get rarity emoji for achievements
 */
export const getRarityEmoji = (rarity: string): string => {
  switch (rarity) {
    case 'legendary': return '👑';
    case 'epic': return '💎';
    case 'rare': return '⭐';
    case 'common': return '🏅';
    default: return '🏆';
  }
};