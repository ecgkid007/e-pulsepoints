import { create } from 'zustand';

export interface RewardNotification {
  id: string;
  type: 'xp' | 'gems' | 'hearts' | 'pulsepoints';
  amount: number;
  source?: string;
  timestamp: number;
  previousAmount?: number;
}

interface RewardStore {
  rewards: RewardNotification[];
  currentReward: RewardNotification | null;
  addReward: (type: 'xp' | 'gems' | 'hearts' | 'pulsepoints', amount: number, source?: string, previousAmount?: number) => void;
  showNextReward: () => void;
  clearCurrentReward: () => void;
}

export const useRewardStore = create<RewardStore>((set, get) => ({
  rewards: [],
  currentReward: null,

  addReward: (type, amount, source, previousAmount) => {
    // Skip XP popups - only show gems and hearts
    if (type === 'xp') {
      console.log(`✨ XP earned: +${amount} (no popup)`);
      return;
    }

    const reward: RewardNotification = {
      id: `${type}-${Date.now()}-${Math.random()}`,
      type,
      amount,
      source,
      timestamp: Date.now(),
      previousAmount
    };

    set(state => ({
      rewards: [...state.rewards, reward]
    }));

    // Auto-show if nothing is currently showing
    if (!get().currentReward) {
      get().showNextReward();
    }
  },

  showNextReward: () => {
    const { rewards } = get();
    if (rewards.length > 0) {
      set({
        currentReward: rewards[0],
        rewards: rewards.slice(1)
      });
    }
  },

  clearCurrentReward: () => {
    set({ currentReward: null });
    
    // Show next reward after a brief delay
    setTimeout(() => {
      get().showNextReward();
    }, 300);
  }
}));
