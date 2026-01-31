import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  User, 
  Trash2, 
  Instagram, 
  Youtube, 
  Facebook, 
  Twitter, 
  Linkedin,
  Lock,
  Sparkles,
  HelpCircle,
  Mail,
  MessageCircle,
  Share2,
  Activity,
  Calculator,
  Stethoscope,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';
import { subscribeEmail } from '../services/emailSubscriptionService';
import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';

interface SecondaryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToProfile?: () => void;
  onDeleteAccount?: () => void;
  onNavigateToFAQ?: () => void;
  userName?: string;
  userEmail?: string;
}

interface SocialMediaItem {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  url: string;
  gradient: string;
}

interface ComingSoonTool {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  badge: string;
}

const SecondaryDrawer: React.FC<SecondaryDrawerProps> = ({
  isOpen,
  onClose,
  onNavigateToProfile,
  onDeleteAccount,
  onNavigateToFAQ,
  userName = 'Doctor',
  userEmail
}) => {
  const [showComingSoonPopup, setShowComingSoonPopup] = useState(false);
  const [selectedTool, setSelectedTool] = useState<string>('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);

  // Social media platforms data
  const socialMediaPlatforms: SocialMediaItem[] = [
    {
      id: 'instagram',
      name: 'Instagram',
      icon: <Instagram className="w-5 h-5" />,
      color: '#E4405F',
      gradient: 'from-purple-600 via-pink-600 to-orange-500',
      url: 'https://www.instagram.com/epulsepoints/'
    },
    {
      id: 'youtube',
      name: 'YouTube',
      icon: <Youtube className="w-5 h-5" />,
      color: '#FF0000',
      gradient: 'from-red-600 to-red-500',
      url: 'https://youtube.com/@ecgkid?si=TC-NstetWhoxopHU'
    },
    {
      id: 'facebook',
      name: 'Facebook',
      icon: <Facebook className="w-5 h-5" />,
      color: '#1877F2',
      gradient: 'from-blue-600 to-blue-500',
      url: 'https://www.facebook.com/Ecgkid/'
    },
    {
      id: 'twitter',
      name: 'X',
      icon: <Twitter className="w-5 h-5" />,
      color: '#000000',
      gradient: 'from-gray-800 to-gray-900',
      url: 'https://x.com/ecgkidportal'
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      icon: <Linkedin className="w-5 h-5" />,
      color: '#0A66C2',
      gradient: 'from-blue-700 to-blue-600',
      url: 'https://www.linkedin.com/company/epulsepoints'
    }
  ];

  // Coming soon tools
  const comingSoonTools: ComingSoonTool[] = [
    {
      id: 'e-analyzer',
      name: 'E-Analyzer',
      icon: <Activity className="w-6 h-6" />,
      description: 'AI ECG Interpretation',
      badge: '🔥 Coming Soon'
    },
    {
      id: 'medical-calc',
      name: 'Medical Calculator Suite',
      icon: <Calculator className="w-6 h-6" />,
      description: 'Drug doses, QTc, MAP, ABG',
      badge: '🔐 Coming Soon'
    },
    {
      id: 'icu-tools',
      name: 'ICU Tools Pack',
      icon: <Stethoscope className="w-6 h-6" />,
      description: 'Critical care utilities',
      badge: '📟 Coming Soon'
    }
  ];

  const handleSocialMediaClick = async (platform: SocialMediaItem) => {
    try {
      if (Capacitor.isNativePlatform()) {
        await Browser.open({ url: platform.url });
      } else {
        window.open(platform.url, '_blank', 'noopener,noreferrer');
      }
      toast({
        title: `Opening ${platform.name}`,
        description: 'Follow us for updates and tips!',
        duration: 2000
      });
    } catch (error) {
      console.error('Error opening social media:', error);
      toast({
        title: 'Error',
        description: 'Failed to open link',
        variant: 'destructive'
      });
    }
  };

  const handleComingSoonClick = (tool: ComingSoonTool) => {
    setSelectedTool(tool.name);
    setShowComingSoonPopup(true);
    setTimeout(() => setShowComingSoonPopup(false), 2500);
  };

  const handleSupportEmail = () => {
    const email = 'support@ecgkid.com';
    const subject = 'E-PulsePoints Support Request';
    const mailtoLink = `mailto:${email}?subject=${encodeURIComponent(subject)}`;
    window.location.href = mailtoLink;
  };

  const handleShareApp = async () => {
    const shareMessage = "I'm mastering ECG patterns daily using E-PulsePoints ❤️ Try it now!";
    const shareUrl = 'https://app.ecgkid.com';
    
    try {
      if (Capacitor.isNativePlatform() && Share) {
        await Share.share({
          title: 'E-PulsePoints - ECG Learning App',
          text: shareMessage,
          url: shareUrl,
          dialogTitle: 'Share E-PulsePoints'
        });
      } else if (navigator.share) {
        await navigator.share({
          title: 'E-PulsePoints - ECG Learning App',
          text: shareMessage,
          url: shareUrl
        });
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(`${shareMessage}\n${shareUrl}`);
        toast({
          title: '✓ Copied to clipboard!',
          description: 'Share message copied',
          duration: 3000
        });
      }
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  const handleNewsletterSubscribe = async () => {
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      toast({
        title: 'Invalid email',
        description: 'Please enter a valid email address',
        variant: 'destructive'
      });
      return;
    }

    setIsSubscribing(true);
    
    try {
      const result = await subscribeEmail(newsletterEmail, 'secondary-menu');
      
      if (result.success) {
        toast({
          title: '✓ Subscribed!',
          description: 'You\'ll receive weekly ECG tips and updates',
          duration: 4000
        });
        setNewsletterEmail('');
      } else {
        toast({
          title: 'Subscription failed',
          description: result.message,
          variant: result.message.includes('already subscribed') ? 'default' : 'destructive'
        });
      }
    } catch (error) {
      console.error('Newsletter subscription error:', error);
      toast({
        title: 'Error',
        description: 'Failed to subscribe. Please try again later.',
        variant: 'destructive'
      });
    } finally {
      setIsSubscribing(false);
    }
  };

  return (
    <>
      {/* Overlay backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Drawer panel - slides from LEFT */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ 
              type: 'spring', 
              damping: 25, 
              stiffness: 200,
              mass: 0.8
            }}
            className="fixed top-0 left-0 h-full w-[85vw] max-w-[400px] bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 shadow-2xl z-[9999] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-500 via-purple-600 to-pink-500 p-4 shadow-lg z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-white" />
                  <h2 className="text-white font-black text-lg">More</h2>
                </div>
                <button
                  onClick={onClose}
                  className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition-all backdrop-blur-sm"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-4 space-y-5 pb-24">
              
              {/* 1. Profile Section */}
              <Card className="border-2 border-purple-200 shadow-lg overflow-hidden bg-white">
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-white/20 backdrop-blur-lg p-3 rounded-full">
                      <User className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-base">Hello, {userName}! 👋</h3>
                      {userEmail && <p className="text-white/80 text-xs">{userEmail}</p>}
                    </div>
                  </div>
                </div>
                <CardContent className="p-3 space-y-2">
                  <Button
                    onClick={() => {
                      onNavigateToProfile?.();
                      onClose();
                    }}
                    className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-xl font-bold shadow-md"
                  >
                    <User className="w-4 h-4 mr-2" />
                    My Profile
                  </Button>
                  <Button
                    onClick={() => {
                      onDeleteAccount?.();
                      onClose();
                    }}
                    variant="outline"
                    className="w-full border-2 border-red-300 text-red-600 hover:bg-red-50 rounded-xl font-semibold"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Account
                  </Button>
                </CardContent>
              </Card>

              {/* 2. Social Media Connections */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <h3 className="font-black text-gray-900 text-base">Follow Us & Stay Updated</h3>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {socialMediaPlatforms.map((platform) => (
                    <motion.button
                      key={platform.id}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleSocialMediaClick(platform)}
                      className={`bg-gradient-to-r ${platform.gradient} text-white rounded-2xl p-3 shadow-lg hover:shadow-xl transition-all flex items-center gap-2 justify-center`}
                    >
                      {platform.icon}
                      <span className="font-bold text-sm">{platform.name}</span>
                    </motion.button>
                  ))}
                  {/* Last item spans 2 columns if odd number */}
                  {socialMediaPlatforms.length % 2 !== 0 && <div />}
                </div>
              </div>

              {/* 3. Coming Soon Tools */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Lock className="w-4 h-4 text-gray-400" />
                  <h3 className="font-black text-gray-900 text-base">Future AI Tools</h3>
                </div>
                <div className="space-y-2">
                  {comingSoonTools.map((tool) => (
                    <motion.div
                      key={tool.id}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleComingSoonClick(tool)}
                      className="relative bg-gradient-to-r from-gray-100 to-gray-200 rounded-2xl p-4 border-2 border-gray-300 opacity-60 cursor-not-allowed overflow-hidden"
                    >
                      {/* Coming Soon Ribbon */}
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-yellow-500 text-white text-xs font-bold px-2 py-0.5">
                          Soon
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="bg-white/50 p-2 rounded-xl">
                          {tool.icon}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-gray-700 text-sm">{tool.name}</h4>
                            <Lock className="w-3 h-3 text-gray-400" />
                          </div>
                          <p className="text-xs text-gray-500">{tool.description}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* 4. Resources & Support Hub */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <HelpCircle className="w-4 h-4 text-blue-600" />
                  <h3 className="font-black text-gray-900 text-base">Help & Resources</h3>
                </div>
                <div className="space-y-2">
                  <Button
                    onClick={handleSupportEmail}
                    variant="outline"
                    className="w-full justify-start bg-white border-2 border-blue-200 hover:bg-blue-50 rounded-xl font-semibold text-gray-800"
                  >
                    <Mail className="w-4 h-4 mr-3 text-blue-600" />
                    Help Desk / Support Center
                  </Button>
                  <Button
                    onClick={() => {
                      onNavigateToFAQ?.();
                      onClose();
                    }}
                    variant="outline"
                    className="w-full justify-start bg-white border-2 border-green-200 hover:bg-green-50 rounded-xl font-semibold text-gray-800"
                  >
                    <MessageCircle className="w-4 h-4 mr-3 text-green-600" />
                    FAQ
                  </Button>
                </div>
              </div>

              {/* 5. Share App Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleShareApp}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-2xl p-4 shadow-xl font-black text-base flex items-center justify-center gap-3"
              >
                <Share2 className="w-5 h-5" />
                Share E-PulsePoints
              </motion.button>

              {/* 6. Dr. Pulse Tips Newsletter */}
              <Card className="border-2 border-orange-300 shadow-lg overflow-hidden bg-gradient-to-br from-orange-50 to-yellow-50">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3 mb-3">
                    <img 
                      src="/images/mascots/heart-mascot-hello.png" 
                      alt="Dr. Pulse" 
                      className="w-16 h-16 object-contain drop-shadow-lg"
                    />
                    <div className="flex-1">
                      <h3 className="font-black text-gray-900 text-base mb-1 flex items-center gap-2">
                        💚 Dr. Pulse ECG Tips
                      </h3>
                      <p className="text-sm text-gray-700">
                        Get weekly ECG tricks sent to your inbox.
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <input
                      type="email"
                      placeholder="Enter your email"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      disabled={isSubscribing}
                      className="w-full px-4 py-2 rounded-xl border-2 border-gray-300 focus:border-orange-500 focus:outline-none text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    <Button
                      onClick={handleNewsletterSubscribe}
                      disabled={isSubscribing || !newsletterEmail.trim()}
                      className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubscribing ? (
                        <>
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
                          />
                          Subscribing...
                        </>
                      ) : (
                        <>
                          📧 Subscribe
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Footer branding */}
              <div className="text-center pt-4 pb-2 border-t border-gray-200">
                <p className="text-xs text-gray-500 mb-1">E-PulsePoints™</p>
                <p className="text-[10px] text-gray-400">Professional ECG Training Platform</p>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Coming Soon Popup */}
      <AnimatePresence>
        {showComingSoonPopup && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 50 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[10000] bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-4 rounded-2xl shadow-2xl border-2 border-white/20 backdrop-blur-lg"
          >
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6" />
              <div>
                <p className="font-black text-sm">{selectedTool}</p>
                <p className="text-xs text-white/90">Releasing soon! Stay tuned 🚀</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default SecondaryDrawer;
