import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, Download, Trophy, Star, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface RewardClaimButtonProps {
  examId: string;
  userRank: number;
  score: number;
}

export const RewardClaimButton: React.FC<RewardClaimButtonProps> = ({
  examId,
  userRank,
  score
}) => {
  const [isClaiming, setIsClaiming] = useState(false);
  const [isClaimed, setIsClaimed] = useState(false);

  // Simulate event end check - in real app, this would check Firebase
  const [eventEnded] = useState(true); // For demo purposes

  const getRewardDetails = () => {
    if (userRank === 1) {
      return {
        text: "Claim Certificate + Badge + 500 gems",
        icon: Crown,
        color: "from-yellow-400 to-yellow-600",
        gems: 500,
        hasCertificate: true,
        hasBadge: true
      };
    }
    if (userRank <= 50) {
      return {
        text: "Claim 1000 gems + Certificate",
        icon: Trophy,
        color: "from-green-400 to-green-600",
        gems: 1000,
        hasCertificate: true,
        hasBadge: false
      };
    }
    if (userRank <= 100) {
      return {
        text: "Claim 500 gems + Certificate",
        icon: Star,
        color: "from-blue-400 to-blue-600",
        gems: 500,
        hasCertificate: true,
        hasBadge: false
      };
    }
    return null;
  };

  const rewardDetails = getRewardDetails();

  const handleClaimReward = async () => {
    if (!rewardDetails || isClaimed || !eventEnded) return;

    setIsClaiming(true);
    try {
      // Simulate API call to claim rewards
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setIsClaimed(true);
      toast.success(`🎉 Rewards claimed! +${rewardDetails.gems} gems added to your account!`);
      
      // In real app, would update user's gems via Firebase
      // await updateUserGems(user.uid, rewardDetails.gems);
    } catch (error) {
      console.error('Failed to claim reward:', error);
      toast.error('Failed to claim reward. Please try again.');
    } finally {
      setIsClaiming(false);
    }
  };

  const handleDownloadCertificate = () => {
    // In real app, this would generate and download certificate
    toast.success('Certificate download started!');
    
    // Simulate certificate generation
    const link = document.createElement('a');
    link.href = '#'; // Would be actual certificate URL
    link.download = `ECG_Exam_Certificate_Rank_${userRank}.pdf`;
    // link.click(); // Uncomment in real implementation
    
    toast.info('🏆 Certificate ready for download!');
  };

  if (!rewardDetails) {
    return (
      <div className="text-sm text-gray-500 text-center">
        No rewards available for this rank
      </div>
    );
  }

  if (!eventEnded) {
    return (
      <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
        <div className="text-yellow-800 font-medium mb-1">Event in Progress</div>
        <div className="text-yellow-700 text-sm">Rewards will be available after the event ends</div>
      </div>
    );
  }

  const RewardIcon = rewardDetails.icon;

  return (
    <div className="space-y-3">
      <AnimatePresence mode="wait">
        {!isClaimed ? (
          <motion.div
            key="claim"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
          >
            <Button
              onClick={handleClaimReward}
              disabled={isClaiming}
              className={`w-full h-12 bg-gradient-to-r ${rewardDetails.color} hover:opacity-90 text-white font-bold shadow-lg group relative overflow-hidden`}
            >
              <AnimatePresence>
                {isClaiming ? (
                  <motion.div
                    key="claiming"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2"
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                    />
                    Claiming Rewards...
                  </motion.div>
                ) : (
                  <motion.div
                    key="claim-text"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2"
                  >
                    <Gift className="w-5 h-5 group-hover:animate-bounce" />
                    {rewardDetails.text}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Shimmer effect */}
              <motion.div
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-y-0 w-8 bg-white/20 skew-x-12"
              />
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key="claimed"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="space-y-2"
          >
            {/* Claimed Status */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-green-50 border-2 border-green-200 rounded-lg p-3 text-center"
            >
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="flex items-center justify-center gap-2 text-green-700 font-medium"
              >
                <RewardIcon className="w-5 h-5" />
                Rewards Claimed!
              </motion.div>
              <div className="text-green-600 text-sm mt-1">
                +{rewardDetails.gems} gems added to your account
              </div>
            </motion.div>

            {/* Download Certificate Button */}
            {rewardDetails.hasCertificate && (
              <Button
                onClick={handleDownloadCertificate}
                variant="outline"
                className="w-full group"
              >
                <Download className="w-4 h-4 mr-2 group-hover:animate-bounce" />
                Download Certificate
              </Button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reward Details */}
      <div className="text-xs text-gray-600 text-center space-y-1">
        <div className="flex items-center justify-center gap-4">
          <span>💎 {rewardDetails.gems} gems</span>
          {rewardDetails.hasCertificate && <span>📜 Certificate</span>}
          {rewardDetails.hasBadge && <span>🏅 Badge</span>}
        </div>
        <div>Rank #{userRank} • Score: {score}/100</div>
      </div>
    </div>
  );
};