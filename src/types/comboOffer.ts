/**
 * Combo Offer Types
 * Defines bundle products with currency bonuses
 */

export interface ComboOffer {
  id: string;
  name: string;
  description: string;
  
  // Bundle contents (all optional - supports currency-only bundles)
  digitalProductId?: string; // Reference to actual product (optional)
  digitalProductName?: string; // Optional - only for product bundles
  bonusGems?: number;
  bonusPulsePoints?: number;
  bonusHearts?: number;
  bonusXP?: number; // Added for XP bonuses
  bonusEcgAnalyses?: number; // Added for ECG analysis bonuses
  
  // Pricing
  originalPrice: number; // Combined value if bought separately
  comboPrice: number; // Special combo price (49, 69, 99, 149, 199)
  currency: 'INR'; // Indian Rupees
  savingsPercent: number; // Calculate discount %
  
  // IAP Integration
  productId: string; // Google Play/App Store Product ID for IAP
  
  // Visual elements
  image: string;
  badge?: 'BEST_VALUE' | 'POPULAR' | 'LIMITED' | 'NEW';
  icon?: string; // Gift, Star, Zap for special offers
  
  // Status
  active: boolean;
  featured?: boolean;
  limitedTimeOffer?: boolean;
  expiryDate?: Date;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
}

export interface UserPurchase {
  id: string;
  userId: string;
  
  // What was purchased
  purchaseType: 'digital_product' | 'combo_offer' | 'currency_pack';
  productId: string; // digitalProduct ID or combo ID
  productName: string;
  
  // Bundle details (for combos)
  digitalProductId?: string;
  bonusGems?: number;
  bonusPulsePoints?: number;
  bonusHearts?: number;
  bonusXP?: number;
  bonusEcgAnalyses?: number;
  
  // Payment
  amountPaid: number;
  currency: string;
  
  // Download info (for digital products)
  downloadUrl?: string;
  downloadCount: number;
  lastDownloadedAt?: Date;
  fileSize?: string;
  fileFormat?: string;
  
  // Status
  purchaseDate: Date;
  expiryDate?: Date; // For limited-time access
  isActive: boolean;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
}

export interface PurchaseHistoryFilters {
  type?: 'digital_product' | 'combo_offer' | 'currency_pack';
  startDate?: Date;
  endDate?: Date;
  active?: boolean;
}
