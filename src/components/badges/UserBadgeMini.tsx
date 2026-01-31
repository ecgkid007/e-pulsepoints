/**
 * User Badge Mini - Shows user's top badge in community posts
 * Clickable to show badge details popup
 */

import React, { useEffect, useState } from 'react';
import { getTopBadgesForProfile } from '@/services/badgeService';
import { Badge, CORE_BADGES } from '@/data/badges';
import { RARITY_COLORS } from '@/data/badges';
import BadgeUnlockPopup from './BadgeUnlockPopup';
import {
  Trophy,
  GraduationCap,
  Heart,
  Activity,
  Zap,
  Award,
  Video,
  Flame,
  Star,
  Crown
} from 'lucide-react';

const ICON_MAP: Record<string, React.FC<any>> = {
  GraduationCap,
  Trophy,
  Heart,
  Activity,
  Zap,
  Award,
  Video,
  Flame,
  Star,
  Crown
};

interface UserBadgeMiniProps {
  userId: string;
}

export const UserBadgeMini: React.FC<UserBadgeMiniProps> = ({ userId }) => {
  const [topBadge, setTopBadge] = useState<Badge | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    const loadTopBadge = async () => {
      try {
        console.log('🏅 [UserBadgeMini] Loading badge for userId:', userId);
        const badges = await getTopBadgesForProfile(userId);
        console.log('🏅 [UserBadgeMini] Badges received:', badges);
        
        if (badges && badges.length > 0) {
          setTopBadge(badges[0]); // Get highest rarity badge
          console.log('🏅 [UserBadgeMini] Top badge set:', badges[0]);
        } else {
          console.log('🏅 [UserBadgeMini] No badges found for user:', userId);
        }
      } catch (error) {
        console.error('❌ [UserBadgeMini] Error loading badge:', error);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      loadTopBadge();
    } else {
      console.warn('⚠️ [UserBadgeMini] No userId provided');
      setLoading(false);
    }
  }, [userId]);

  if (loading || !topBadge) return null;

  const IconComponent = ICON_MAP[topBadge.icon] || Trophy;
  
  // Get rarity color as RGB string
  const getRarityColor = (rarity: string): string => {
    const colorMap: Record<string, string> = {
      bronze: 'rgb(180, 83, 9)',
      silver: 'rgb(148, 163, 184)',
      gold: 'rgb(251, 191, 36)',
      platinum: 'rgb(229, 231, 235)',
      diamond: 'rgb(185, 242, 255)'
    };
    return colorMap[rarity] || colorMap.silver;
  };

  const rarityColor = getRarityColor(topBadge.rarity);

  return (
    <>
      <button
        onClick={(e) => {
          e.stopPropagation(); // Prevent post click
          setShowPopup(true);
        }}
        className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold transition-all hover:scale-105 cursor-pointer shadow-md border border-white/20"
        style={{
          background: `linear-gradient(135deg, ${rarityColor}ee, ${rarityColor})`,
          color: 'white',
          boxShadow: `0 2px 8px ${rarityColor}66, inset 0 1px 0 rgba(255,255,255,0.3)`
        }}
        title={`${topBadge.name} - Click to view`}
      >
        <IconComponent className="w-3 h-3 drop-shadow" />
        <span className="truncate max-w-[60px] drop-shadow">{topBadge.name}</span>
      </button>

      {showPopup && (
        <BadgeUnlockPopup
          badge={topBadge}
          onClose={() => setShowPopup(false)}
        />
      )}
    </>
  );
};

export default UserBadgeMini;
