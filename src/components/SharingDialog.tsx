import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Share2, Download, Instagram, MessageCircle, Twitter, Linkedin, Facebook, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { 
  generateShareImage, 
  downloadShareImage, 
  shareViaWebAPI, 
  shareToPlatform,
  type ShareImageData
} from '@/utils/imageShareUtils';

interface SharingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  shareData: ShareImageData;
}

const SharingDialog: React.FC<SharingDialogProps> = ({
  isOpen,
  onClose,
  shareData
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Debug logging for dialog state
  React.useEffect(() => {
    console.log('🎬 SharingDialog state change:', { isOpen, shareData });
  }, [isOpen, shareData]);

  // Generate preview image when dialog opens
  React.useEffect(() => {
    if (isOpen && !previewUrl) {
      console.log('🖼️ Generating preview for sharing dialog...');
      generatePreview();
    }
  }, [isOpen]);

  const generatePreview = async () => {
    if (isGenerating) return;
    
    console.log('🎨 Starting preview generation...', shareData);
    setIsGenerating(true);
    try {
      const imageUrl = await generateShareImage(shareData);
      setPreviewUrl(imageUrl);
      console.log('✅ Preview generated successfully');
    } catch (error) {
      console.error('❌ Failed to generate preview:', error);
      toast({
        title: "Preview Error",
        description: "Failed to generate preview. You can still share!",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    try {
      const success = await downloadShareImage(shareData);
      if (success) {
        toast({
          title: "✓ Downloaded!",
          description: "Share image saved to your device"
        });
      } else {
        toast({
          title: "Download Failed",
          description: "Please try again",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Download error:', error);
      toast({
        title: "Download Error",
        description: "Failed to download image",
        variant: "destructive"
      });
    }
  };

  const handleWebShare = async () => {
    try {
      const success = await shareViaWebAPI(shareData);
      if (success) {
        toast({
          title: "✓ Shared!",
          description: "Opening share options..."
        });
        onClose();
      }
    } catch (error) {
      console.error('Web share error:', error);
      toast({
        title: "Share Error",
        description: "Downloading image instead...",
        variant: "destructive"
      });
      handleDownload();
    }
  };

  const handlePlatformShare = async (platform: 'whatsapp' | 'twitter' | 'linkedin' | 'facebook' | 'instagram') => {
    try {
      const success = await shareToPlatform(shareData, platform);
      if (success) {
        const platformNames = {
          whatsapp: 'WhatsApp',
          twitter: 'Twitter',
          linkedin: 'LinkedIn',
          facebook: 'Facebook',
          instagram: 'Instagram'
        };
        
        if (platform === 'instagram') {
          toast({
            title: "Image Downloaded",
            description: "Open Instagram and upload the image from your gallery",
            duration: 5000
          });
        } else {
          toast({
            title: `✓ Shared to ${platformNames[platform]}!`,
            description: "Image downloaded and platform opened"
          });
        }
        
        // Close dialog after successful share
        setTimeout(() => onClose(), 1500);
      }
    } catch (error) {
      console.error(`${platform} share error:`, error);
      toast({
        title: "Share Error",
        description: "Please try again or download manually",
        variant: "destructive"
      });
    }
  };

  const copyShareText = async () => {
    try {
      let shareText = '';
      if (shareData.type === 'achievement') {
        shareText = `Just unlocked "${shareData.title}" achievement in E-Pulsepoints! 🏆\n\n${shareData.description}\n\nJoin me in learning ECG interpretation!\n🔗 app.ecgkid.com\n\n#ECGLearning #MedicalEducation #Cardiology`;
      } else {
        shareText = `Completed "${shareData.title}" ECG quiz in E-Pulsepoints! 🧠\nScore: ${shareData.score?.correct}/${shareData.score?.total} (${shareData.score?.percentage}%)\n\n🔗 app.ecgkid.com\n\n#ECGLearning #MedicalEducation`;
      }

      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      toast({
        title: "✓ Copied!",
        description: "Share text copied to clipboard"
      });
      
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Please copy the text manually",
        variant: "destructive"
      });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden max-h-[90vh] overflow-y-auto relative z-[10000]"
          >
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 p-6 text-white relative">
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="absolute top-4 right-4 text-white hover:bg-white/20"
            >
              <X className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
                <Share2 className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold">
                Share {shareData.type === 'achievement' ? 'Achievement' : 'Quiz Result'}
              </h3>
            </div>
            <p className="text-white/90 text-sm">
              {shareData.type === 'achievement' 
                ? 'Let everyone celebrate your success!' 
                : 'Show off your ECG knowledge!'}
            </p>
          </div>

          {/* Preview Section */}
          <div className="p-6">
            {isGenerating ? (
              <div className="bg-gray-100 rounded-2xl p-8 text-center mb-6">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                <p className="text-gray-600 font-medium">Generating preview...</p>
              </div>
            ) : previewUrl ? (
              <div className="mb-6">
                <p className="text-sm text-gray-600 mb-3 font-medium">Preview:</p>
                <div className="border-2 border-gray-200 rounded-2xl overflow-hidden">
                  <img 
                    src={previewUrl} 
                    alt="Share preview" 
                    className="w-full h-auto max-h-48 object-contain bg-gray-50"
                  />
                </div>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6">
                <p className="text-red-700 text-sm">Failed to generate preview</p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={generatePreview}
                  className="mt-2"
                >
                  Retry Preview
                </Button>
              </div>
            )}

            {/* Quick Actions */}
            <div className="space-y-3 mb-6">
              <h4 className="font-semibold text-gray-800">Quick Actions</h4>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={handleWebShare}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </Button>
                <Button
                  onClick={handleDownload}
                  variant="outline"
                  className="py-3"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>
            </div>

            {/* Platform Sharing */}
            <div className="space-y-3 mb-6">
              <h4 className="font-semibold text-gray-800">Share to Platform</h4>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={() => handlePlatformShare('whatsapp')}
                  variant="outline"
                  className="justify-start text-green-600 hover:bg-green-50 border-green-200"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  WhatsApp
                </Button>
                <Button
                  onClick={() => handlePlatformShare('instagram')}
                  variant="outline"
                  className="justify-start text-pink-600 hover:bg-pink-50 border-pink-200"
                >
                  <Instagram className="w-4 h-4 mr-2" />
                  Instagram
                </Button>
                <Button
                  onClick={() => handlePlatformShare('twitter')}
                  variant="outline"
                  className="justify-start text-blue-500 hover:bg-blue-50 border-blue-200"
                >
                  <Twitter className="w-4 h-4 mr-2" />
                  Twitter
                </Button>
                <Button
                  onClick={() => handlePlatformShare('linkedin')}
                  variant="outline"
                  className="justify-start text-blue-700 hover:bg-blue-50 border-blue-200"
                >
                  <Linkedin className="w-4 h-4 mr-2" />
                  LinkedIn
                </Button>
              </div>
              <Button
                onClick={() => handlePlatformShare('facebook')}
                variant="outline"
                className="w-full justify-start text-blue-600 hover:bg-blue-50 border-blue-200"
              >
                <Facebook className="w-4 h-4 mr-2" />
                Facebook
              </Button>
            </div>

            {/* Copy Text */}
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-800">Copy Share Text</h4>
              <Button
                onClick={copyShareText}
                variant="outline"
                className="w-full justify-start"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 mr-2 text-green-600" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Text
                  </>
                )}
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SharingDialog;