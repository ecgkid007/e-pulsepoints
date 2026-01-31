import React, { useState, useEffect } from 'react';
import { X, Heart, Diamond, Star, Zap, TrendingUp, ShoppingBag, Smartphone, Download, Package, FileText, BookOpen, Compass, Trophy, Gift, Crown, Book, Target, Sparkles, Activity, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { billingService, HEART_PACKS, type HeartPack } from '@/services/BillingService';
import { findPackageByProductId, logOfferingDetails } from '@/utils/revenueCatHelpers';
import { StoreProduct, DIGITAL_PRODUCTS, PHYSICAL_PRODUCTS } from '@/data/storeItems';
import { digitalProductService, FirestoreProduct } from '@/services/digitalProductService';
import { comboOfferService } from '@/services/comboOfferService';
import { ComboOffer } from '@/types/comboOffer';
import { DownloadService, downloadableFiles } from '@/services/downloadService';
import { addToDownloadHistory } from './DownloadsComponent';
import { isReviewerAccount } from '@/utils/premiumFeatures';
import { auth } from '@/firebase';
import { useRewardStore } from '@/stores/rewardStore';
import { useUISounds } from '@/hooks/useUISounds';
import { ProductConfirmationPopup, PurchasedItem } from '@/components/shop/ProductConfirmationPopup';
import { purchaseHistoryService } from '@/services/purchaseHistoryService';
import { useTaskProgress } from '@/hooks/useTaskProgress';
import { useGameState } from '@/hooks/useGameState';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { CapacitorHttp } from '@capacitor/core';
import { CurrencyWarningPopup } from '@/components/CurrencyWarningPopup';
import { useRevenueCat } from '@/contexts/RevenueCatContext';
import { PRODUCT_REWARDS } from '@/types/revenuecat';
import { icuPurchaseService, ICUProduct } from '@/services/icuPurchaseService';
import { icuProcedureService } from '@/services/icuProcedureService';

interface ShopItem {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  currency: 'gems' | 'xp' | 'money' | 'pulsepoints';
  cost: number;
  reward: {
    type: 'hearts' | 'gems' | 'xp' | 'ecgAnalysis' | 'pulsepoints';
    amount: number;
  };
  popular?: boolean;
  bestValue?: boolean;
  priceDisplay?: string; // For real money purchases
  productId?: string; // For Google Play purchases
}

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  userStats: {
    gems: number;
    xp: number;
    hearts: number;
    pulsepoints: number;
  };
  userId: string;
  onPurchase: (itemId: string, currency: 'gems' | 'xp' | 'pulsepoints', cost: number, reward: { type: string; amount: number }) => Promise<void>;
  onUsePulsepoint?: () => Promise<void>; // Callback for using 1 PulsePoint
}

const SHOP_ITEMS: ShopItem[] = [
  // 💰 REAL MONEY PURCHASES (Google Play)
  {
    id: 'google-play-hearts-5',
    name: '5 Hearts',
    description: '🔥 Support the app & continue learning!',
    icon: Smartphone,
    currency: 'money',
    cost: 49,
    priceDisplay: '₹49',
    productId: 'com.ecgkid.pulsepoints.hearts.5',
    reward: { type: 'hearts', amount: 5 },
    popular: true,
    bestValue: true
  },
  {
    id: 'google-play-gems-500',
    name: '500 Gems',
    description: '💎 Get gems to unlock premium digital products!',
    icon: Smartphone,
    currency: 'money',
    cost: 49,
    priceDisplay: '₹49',
    productId: 'com.ecgkid.pulsepoints.gems.500',
    reward: { type: 'gems', amount: 500 },
    popular: true,
    bestValue: true
  },
  
  // 🌟 PULSEPOINTS (Premium Currency)
  {
    id: 'pulsepoints-1',
    name: '1 PulsePoint',
    description: '⚡ 1 PulsePoint = Restore 5 Hearts + 1000 Gems!',
    icon: Zap,
    currency: 'money',
    cost: 49,
    priceDisplay: '₹49',
    productId: 'com.ecgkid.pulsepoints.1',
    reward: { type: 'pulsepoints', amount: 1 },
    popular: true
  },
  {
    id: 'pulsepoints-5',
    name: '5 PulsePoints',
    description: '⚡ Great value bundle!',
    icon: Zap,
    currency: 'money',
    cost: 199,
    priceDisplay: '₹199',
    productId: 'com.ecgkid.pulsepoints.5',
    reward: { type: 'pulsepoints', amount: 5 },
    bestValue: true
  },
  {
    id: 'pulsepoints-10',
    name: '10 PulsePoints',
    description: '⚡ Maximum value package!',
    icon: Zap,
    currency: 'money',
    cost: 399,
    priceDisplay: '₹399',
    productId: 'com.ecgkid.pulsepoints.10',
    reward: { type: 'pulsepoints', amount: 10 }
  },
  
  // 🔬 ECG ANALYZER CREDITS
  {
    id: 'ecg-analysis-10',
    name: '10 ECG Analyses',
    description: '🔬 Professional ECG image analysis powered by AI',
    icon: Zap,
    currency: 'money',
    cost: 49,
    priceDisplay: '₹49',
    productId: 'com.ecgkid.pulsepoints.ecganalysis.10',
    reward: { type: 'ecgAnalysis', amount: 10 },
    popular: true,
    bestValue: true
  },
  
  // Gems to Hearts - Updated pricing
  {
    id: 'gems-to-hearts-5',
    name: 'Full Refill (5 Hearts)',
    description: 'Maximum hearts! Restore all lives instantly',
    icon: Heart,
    currency: 'gems',
    cost: 500,
    reward: { type: 'hearts', amount: 5 },
    bestValue: true,
    popular: true
  },
  
  // XP to Gems
  {
    id: 'xp-to-gems-50',
    name: '50 Gems',
    description: 'Quick gem boost',
    icon: Diamond,
    currency: 'xp',
    cost: 500,
    reward: { type: 'gems', amount: 50 }
  },
  {
    id: 'xp-to-gems-100',
    name: '100 Gems',
    description: 'Popular choice for gem conversion',
    icon: Diamond,
    currency: 'xp',
    cost: 1000,
    reward: { type: 'gems', amount: 100 },
    popular: true
  },
  {
    id: 'xp-to-gems-250',
    name: '250 Gems',
    description: 'Maximum gem value',
    icon: Diamond,
    currency: 'xp',
    cost: 2000,
    reward: { type: 'gems', amount: 250 },
    bestValue: true
  }
];

// Icon mapping for Firestore products and combo offers
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  'FileText': FileText,
  'Heart': Heart,
  'BookOpen': BookOpen,
  'Zap': Zap,
  'Compass': Compass,
  'Trophy': Trophy,
  'Download': Download,
  'Package': Package,
  'Gift': Gift,
  'Star': Star,
  'Crown': Crown,
  'Book': Book,
  'Target': Target
};

const getIconComponent = (iconName: string) => {
  return iconMap[iconName] || FileText; // Default to FileText if not found
};

// Mapping of product IDs to their correct image paths (matches Firestore structure)
const PRODUCT_IMAGE_MAPPING: Record<string, string> = {
  'flashcards_pro': '/assets/store/flashcards_pro.png',
  'bls_acls_bundle': '/assets/store/bls_acls_bundle.png',
  'pocket_book': '/assets/store/pocket_book.png',
  'case_scenarios': '/assets/store/case_scenarios.png',
  'microlearning_pack': '/assets/store/microlearning_pack.png',
  'axis_guide': '/assets/store/axis_guide.png',
  'journal_pages': '/assets/store/journal_pages.png',
  'bonus_quiz': '/assets/store/bonus_quiz.png'
};

// Helper function to get product image with robust fallback
const getProductImage = (product: StoreProduct, firestoreProducts: FirestoreProduct[]): string | null => {
  console.log(`🖼️ === IMAGE LOOKUP FOR: ${product.name} (${product.id}) ===`);
  
  // First priority: Check Firestore products by exact ID match (real Firebase Storage URLs)
  const firestoreProduct = firestoreProducts.find(fp => fp.id === product.id);
  if (firestoreProduct?.image && firestoreProduct.image.startsWith('https://firebasestorage.googleapis.com')) {
    console.log(`✅ Using Firestore image:`, firestoreProduct.image);
    return firestoreProduct.image;
  }
  
  // Second priority: Use the correct image mapping from our local assets
  const mappedImagePath = PRODUCT_IMAGE_MAPPING[product.id];
  if (mappedImagePath) {
    console.log(`✅ Using local mapped image:`, mappedImagePath);
    return mappedImagePath;
  }
  
  // Third priority: Only use product image if it's a valid external URL (not our broken test URLs)
  if (product.image && product.image.startsWith('https://') && !product.image.includes('token=ecg-') && !product.image.includes('token=bls-')) {
    console.log(`✅ Using product's direct image URL:`, product.image);
    return product.image;
  }
  
  // Fourth priority: Try name-based matching with simplified names
  const simplifyName = (name: string) => name.toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\b(ecg|ekg|pro|pack|bundle|guide|pdf|digital)\b/g, '')
    .trim();
  
  const productSimpleName = simplifyName(product.name);
  const nameMatch = firestoreProducts.find(fp => {
    const firestoreSimpleName = simplifyName(fp.name);
    return productSimpleName.includes(firestoreSimpleName) || 
           firestoreSimpleName.includes(productSimpleName) ||
           (productSimpleName && firestoreSimpleName && 
            productSimpleName.split(' ').some(word => 
              word.length > 3 && firestoreSimpleName.includes(word)
            ));
  });
  
  if (nameMatch?.image) {
    console.log(`🔍 Found name match for ${product.name} -> ${nameMatch.name}:`, nameMatch.image);
    return nameMatch.image;
  }
  
  // Log when no image is found
  console.log(`❓ No image found for product: ${product.name}, tried:
    - Firestore product match
    - Image mapping: ${PRODUCT_IMAGE_MAPPING[product.id] || 'No mapping found'}
    - Direct image URL: ${product.image || 'None'}
    - Name-based matching: ${nameMatch ? 'Found match but no image' : 'No match found'}`);
  return null;
};

export const ShopModal: React.FC<ShopModalProps> = ({ isOpen, onClose, userStats, userId, onPurchase, onUsePulsepoint }) => {
  const [selectedTab, setSelectedTab] = useState<'all' | 'hearts' | 'gems' | 'pulsepoints' | 'digital' | 'refills' | 'combos' | 'merch' | 'icu'>('all');
  const [purchasingItem, setPurchasingItem] = useState<string | null>(null);
  const [billingAvailable, setBillingAvailable] = useState(false);
  const [filterExpanded, setFilterExpanded] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [purchasedItems, setPurchasedItems] = useState<PurchasedItem[]>([]);
  const [pendingDownloadUrl, setPendingDownloadUrl] = useState<string | null>(null);
  const [digitalProducts, setDigitalProducts] = useState<StoreProduct[]>(DIGITAL_PRODUCTS);
  const [firestoreProducts, setFirestoreProducts] = useState<FirestoreProduct[]>([]);
  const [physicalProducts] = useState<StoreProduct[]>(PHYSICAL_PRODUCTS);
  const [icuProducts, setIcuProducts] = useState<ICUProduct[]>([]);
  const [comboOffers, setComboOffers] = useState<ComboOffer[]>([]);
  const [loadingCombos, setLoadingCombos] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [showCurrencyWarning, setShowCurrencyWarning] = useState(false);
  const [currencyRequired, setCurrencyRequired] = useState({ type: 'gems' as 'hearts' | 'gems' | 'pulsepoints', amount: 0, current: 0 });
  const [showFeaturedBanner, setShowFeaturedBanner] = useState(true);
  const { addReward } = useRewardStore();
  const { playRewardSound, playCorrectSound, playSwooshSound } = useUISounds();
  const { trackDigitalProductPurchase } = useTaskProgress();
  const { addHearts, addGems, addPulsePoints } = useGameState();
  const { offerings, purchasePackage, isLoading: revenueCatLoading } = useRevenueCat();
  
  // Get user and check if it's a reviewer account
  const currentUser = auth.currentUser;
  const isReviewer = currentUser ? isReviewerAccount({
    email: currentUser.email || '',
    id: currentUser.uid,
    username: '',
    xp: 0,
    gems: 0,
    hearts: 0,
    pulsepoints: 0,
    streak: 0,
    lastLoginDate: '',
    rank: 'E-Pulsepoints Intern'
  }) : false;

  // Initialize billing service on mount
  useEffect(() => {
    const initBilling = async () => {
      const available = await billingService.initialize();
      setBillingAvailable(available);
    };
    initBilling();
  }, []);

  // Fetch digital products from Firestore
  useEffect(() => {
    const fetchProducts = async () => {
      setLoadingProducts(true);
      try {
        const products = await digitalProductService.getAllProducts(true);
        setFirestoreProducts(products);
        console.log(`✅ Loaded ${products.length} digital products from Firestore`);
        console.log('🖼️ Firestore products with images:', products.filter(p => p.image).map(p => ({ 
          id: p.id, 
          name: p.name, 
          image: p.image 
        })));
        
        // Load ICU products
        const icuProductsData = await icuPurchaseService.getAvailableProducts();
        setIcuProducts(icuProductsData);
        console.log(`✅ Loaded ${icuProductsData.length} ICU products`);
      } catch (error) {
        console.error('❌ Error loading digital products:', error);
      } finally {
        setLoadingProducts(false);
      }
    };

    if (isOpen) {
      fetchProducts();
    }
  }, [isOpen]);
  
  // Fetch combo offers from Firestore
  useEffect(() => {
    const fetchCombos = async () => {
      setLoadingCombos(true);
      try {
        // Force refresh to get latest offers from Firestore
        const offers = await comboOfferService.getAllOffers(true);
        setComboOffers(offers);
        console.log(`✅ Loaded ${offers.length} combo offers from Firestore`);
        console.log('📦 Combo offers:', offers.map(o => ({ id: o.id, name: o.name, price: o.comboPrice })));
      } catch (error) {
        console.error('❌ Error loading combo offers:', error);
      } finally {
        setLoadingCombos(false);
      }
    };

    if (isOpen) {
      fetchCombos();
    }
  }, [isOpen]);

  const filteredItems = SHOP_ITEMS.filter(item => {
    if (selectedTab === 'all') return false; // Hide old currency exchange items from "Everything" tab - focus on modern combos/digital
    if (selectedTab === 'hearts') return item.reward.type === 'hearts' && !item.id.startsWith('pulsepoints');
    if (selectedTab === 'gems') return item.reward.type === 'gems';
    if (selectedTab === 'pulsepoints') return item.id.startsWith('pulsepoints');
    if (selectedTab === 'refills') return item.id.includes('refill') || item.reward.type === 'hearts' || item.reward.type === 'gems';
    if (selectedTab === 'digital') return false; // Hide currency items in digital tab
    if (selectedTab === 'combos') return false; // Hide currency items in combos tab
    if (selectedTab === 'merch') return false; // Hide currency exchange items in merch tab
    return true;
  });

  // Digital products: show in digital tab AND all tab (exclude coming soon)
  const filteredDigitalProducts = (selectedTab === 'digital' || selectedTab === 'all') 
    ? digitalProducts.filter(p => !p.comingSoon) 
    : [];
  
  // ICU products: show in icu tab AND all tab
  const filteredIcuProducts = (selectedTab === 'icu' || selectedTab === 'all') ? icuProducts : [];
  
  // Physical products: show ONLY in merch tab (exclude coming soon for Play Store compliance)
  const filteredPhysicalProducts = (selectedTab === 'merch') 
    ? physicalProducts.filter(p => !p.comingSoon) 
    : [];
  
  // Combo offers: show in combos tab AND all tab (PRIORITY FIRST)
  const filteredComboOffers = (selectedTab === 'combos' || selectedTab === 'all') ? comboOffers : [];

  const handlePurchase = async (item: ShopItem) => {
    // Handle Google Play purchases separately
    if (item.currency === 'money') {
      console.log('� Buy clicked:', item.id, item.name);
      console.log('�💰 ShopModal: Money purchase initiated');
      console.log('💰 Item details:', {
        id: item.id,
        name: item.name,
        productId: item.productId,
        rewardType: item.reward.type,
        rewardAmount: item.reward.amount,
        billingAvailable
      });
      
      setPurchasingItem(item.id);
      
      try {
        if (!billingAvailable) {
          console.error('❌ Billing not available');
          toast({
            title: 'Not Available',
            description: 'In-app purchases are only available in the mobile app. Download from Google Play Store!',
            variant: 'destructive'
          });
          return;
        }

        console.log('✅ Billing available, proceeding with purchase...');
        
        // Try RevenueCat offering first, fallback to billing service
        let success = false;
        let purchasedViaRevenueCat = false;
        
        // Look for package in offerings
        console.log('🔍 Resolving package for product ID:', item.productId);
        const selectedPackage = findPackageByProductId(offerings, item.productId || '');
        
        console.log('📦 Resolved package:', selectedPackage?.identifier || 'NOT FOUND');
        console.log('📦 Package product ID:', selectedPackage?.product?.identifier || 'NOT FOUND');
        
        if (selectedPackage && !revenueCatLoading) {
          console.log('🎯 Using RevenueCat package:', selectedPackage.identifier);
          console.log('🚀 Triggering purchase...');
          
          try {
            const result = await purchasePackage(selectedPackage);
            
            console.log('📊 Purchase result:', result);
            success = result.success;
            purchasedViaRevenueCat = true;
            
            if (success && result.productIdentifier) {
              // Use product rewards mapping
              const mappedRewards = PRODUCT_REWARDS[result.productIdentifier];
              if (mappedRewards) {
                console.log('🎁 Using mapped rewards:', mappedRewards);
                
                if (mappedRewards.hearts) {
                  await addHearts(mappedRewards.hearts, 'shop_purchase');
                }
                if (mappedRewards.gems) {
                  await addGems(mappedRewards.gems, 'shop_purchase');
                }
                if (mappedRewards.pulsepoints) {
                  await addPulsePoints(mappedRewards.pulsepoints, 'shop_purchase');
                }
              }
            }
          } catch (rcError) {
            console.error('❌ RevenueCat purchase error:', rcError);
            console.warn('⚠️ RevenueCat purchase failed, falling back to billing service:', rcError);
            purchasedViaRevenueCat = false;
          }
        } else {
          console.warn('⚠️ No package found or RevenueCat loading, using billing service');
        }
        
        // Fallback to billing service if RevenueCat didn't work
        if (!purchasedViaRevenueCat) {
          console.log('🔄 Using fallback billing service...');
          
          if (item.reward.type === 'ecgAnalysis') {
            console.log('🔬 Purchasing ECG Analysis pack...');
            const result = await billingService.purchaseECGAnalysisPack(item.productId!);
            success = result.success;
          } else if (item.reward.type === 'gems') {
            console.log('💎 Purchasing Gem pack...');
            const result = await billingService.purchaseGemPack(item.productId!);
            success = result.success;
          } else if (item.reward.type === 'hearts') {
            console.log('💖 Purchasing Heart pack...');
            const result = await billingService.purchaseHeartPack(item.productId!);
            success = result.success;
          } else if (item.reward.type === 'pulsepoints') {
            console.log('⚡ Purchasing PulsePoints...');
            const result = await billingService.purchaseGemPack(item.productId!);
            success = result.success;
          } else {
            console.error('❌ Unknown reward type:', item.reward.type);
            success = false;
          }
          
          // Credit rewards manually for billing service purchases
          if (success) {
            console.log('💰 Crediting rewards after successful purchase:', {
              rewardType: item.reward.type,
              amount: item.reward.amount
            });
            
            if (item.reward.type === 'hearts') {
              await addHearts(item.reward.amount, 'shop_purchase');
              console.log(`✅ Credited ${item.reward.amount} Hearts from shop purchase`);
            } else if (item.reward.type === 'gems') {
              await addGems(item.reward.amount, 'shop_purchase');
              console.log(`✅ Credited ${item.reward.amount} Gems from shop purchase`);
            } else if (item.reward.type === 'pulsepoints') {
              await addPulsePoints(item.reward.amount, 'shop_purchase');
              console.log(`✅ Credited ${item.reward.amount} PulsePoints from shop purchase`);
            } else if (item.reward.type === 'ecgAnalysis') {
              console.log(`🔬 ECG Analysis credits handled by billing service`);
            }
          }
        }
        
        // If purchase was successful, handle rewards and UI
        if (success) {
          // Play success sound
          playCorrectSound();
          
          // Prepare purchased items for confirmation popup
          const purchasedItemsList: PurchasedItem[] = [{
            type: item.reward.type as any,
            amount: item.reward.amount,
            name: item.name,
            description: item.description
          }];
          
          setPurchasedItems(purchasedItemsList);
          setShowConfirmation(true);
          
          // Show reward popup in background
          if (item.reward.type === 'hearts') {
            addReward('hearts', item.reward.amount, 'shop');
          } else if (item.reward.type === 'gems') {
            addReward('gems', item.reward.amount, 'shop');
          } else if (item.reward.type === 'pulsepoints') {
            addReward('pulsepoints', item.reward.amount, 'shop');
            console.log(`🎉 Showing PulsePoints reward popup for ${item.reward.amount} PP`);
          } else if (item.reward.type === 'ecgAnalysis') {
            console.log('🔬 ECG Analysis credits rewarded (no popup)');
          }
        }
      } catch (error) {
        console.error('Google Play purchase failed:', error);
      } finally {
        setPurchasingItem(null);
      }
      return;
    }

    // Handle in-game currency purchases (gems/xp)
    const userCurrency = item.currency === 'gems' ? userStats.gems : userStats.xp;
    
    if (userCurrency < item.cost) {
      toast({
        title: 'Insufficient Funds',
        description: `You need ${item.cost} ${item.currency.toUpperCase()} but only have ${userCurrency}`,
        variant: 'destructive'
      });
      return;
    }

    setPurchasingItem(item.id);
    
    try {
      await onPurchase(item.id, item.currency as 'gems' | 'xp', item.cost, item.reward);
      
      // Play success sound
      playRewardSound();
      
      // Prepare purchased items for confirmation popup
      const purchasedItemsList: PurchasedItem[] = [{
        type: item.reward.type as any,
        amount: item.reward.amount,
        name: item.name,
        description: item.description
      }];
      
      setPurchasedItems(purchasedItemsList);
      setShowConfirmation(true);
      
      // Show reward popup in background
      if (item.reward.type === 'hearts') {
        addReward('hearts', item.reward.amount, 'shop');
      } else if (item.reward.type === 'gems') {
        addReward('gems', item.reward.amount, 'shop');
      } else if (item.reward.type === 'xp') {
        addReward('xp', item.reward.amount, 'shop');
      } else if (item.reward.type === 'pulsepoints') {
        addReward('pulsepoints', item.reward.amount, 'shop');
      }
    } catch (error) {
      toast({
        title: 'Purchase Failed',
        description: error instanceof Error ? error.message : 'Something went wrong',
        variant: 'destructive'
      });
    } finally {
      setPurchasingItem(null);
    }
  };

  const canAfford = (item: ShopItem) => {
    // Real money purchases are always "affordable" (billing check is separate)
    if (item.currency === 'money') {
      return true;
    }
    
    const userCurrency = item.currency === 'gems' ? userStats.gems : userStats.xp;
    return userCurrency >= item.cost;
  };

  const canAffordProduct = (product: StoreProduct | FirestoreProduct) => {
    if ('comingSoon' in product && product.comingSoon) return false;
    
    // Reviewer account gets everything for free
    if (isReviewer) {
      console.log('🏆 Reviewer account detected - Free access to digital products');
      return true;
    }
    
    // StoreProduct format (uses currency and cost directly)
    if ('currency' in product) {
      const userCurrency = product.currency === 'gems' ? userStats.gems :
                          product.currency === 'pulsepoints' ? userStats.pulsepoints :
                          userStats.xp;
      return userCurrency >= product.cost;
    }
    
    return false;
  };

  const handleProductPurchase = async (product: StoreProduct | FirestoreProduct) => {
    // Reviewer account gets free access to all digital products
    if (isReviewer) {
      console.log('🏆 Reviewer account - Free download access for:', product.name);
      
      setPurchasingItem(product.id);
      
      try {
        // Play success sound
        playCorrectSound();
        
        // Determine product properties
        const productName = product.name;
        const productDownloadUrl = 'downloadUrl' in product ? product.downloadUrl : null;
        const productFileSize = product.fileSize || 'Unknown';
        const productDescription = product.description;
        const productCategory = 'category' in product ? product.category : 'digital';
        
        // Add to download history for reviewers
        if (productDownloadUrl) {
          addToDownloadHistory({
            id: product.id,
            name: productName,
            type: 'digital',
            downloadUrl: productDownloadUrl,
            purchaseDate: new Date().toISOString(),
            fileSize: productFileSize,
            description: productDescription,
            category: productCategory,
            price: 0,
            currency: 'free'
          });
          
          // Also track in download tracking service if user is signed in
          if (userId) {
            try {
              const { downloadTrackingService } = await import('@/services/downloadTrackingService');
              await downloadTrackingService.trackDigitalProduct(
                userId,
                product.id,
                productName,
                productDownloadUrl,
                productFileSize
              );
              console.log('✅ Reviewer download tracked in download service');
            } catch (error) {
              console.error('⚠️ Failed to track reviewer download:', error);
            }
          }
        }
        
        // Get Firestore product for complete data
        const firestoreProduct = firestoreProducts.find(fp => fp.id === product.id);
        const effectiveDownloadUrl = firestoreProduct?.downloadUrl || productDownloadUrl;
        const emailOption = 'emailOption' in product ? product.emailOption : true;
        
        console.log('🏆 Reviewer purchase - Complete data:', {
          productId: product.id,
          productName,
          firestoreUrl: firestoreProduct?.downloadUrl,
          localUrl: productDownloadUrl,
          finalUrl: effectiveDownloadUrl,
          hasProductId: !!product.id,
          emailOption
        });
        
        // Show confirmation popup with free download
        const purchasedItemsList: PurchasedItem[] = [{
          type: 'digital',
          amount: 1,
          name: productName + ' (Reviewer Access)',
          description: 'Free download for reviewers',
          downloadUrl: effectiveDownloadUrl || undefined,
          fileSize: productFileSize,
          productId: product.id
        }];
        
        setPurchasedItems(purchasedItemsList);
        setPendingDownloadUrl(effectiveDownloadUrl || null);
        setShowConfirmation(true);
        
        return;
      } catch (error) {
        toast({
          title: '✅ Purchase Successful!',
          description: `${product.name} purchased and downloaded successfully!`,
          variant: 'default'
        });
      } finally {
        setPurchasingItem(null);
      }
      return;
    }

    // Normal purchase flow for non-reviewers
    let userCurrency = 0;
    let productCost = 0;
    let productCurrency = 'gems';
    
    // Handle StoreProduct format
    if ('currency' in product) {
      userCurrency = product.currency === 'gems' ? (userStats.gems || 0) :
                     product.currency === 'pulsepoints' ? (userStats.pulsepoints || 0) :
                     (userStats.xp || 0);
      productCost = product.cost;
      productCurrency = product.currency;
    }
    
    console.log(`💰 Purchase check: Need ${productCost} ${productCurrency}, have ${userCurrency}`);
    
    if (userCurrency < productCost) {
      setCurrencyRequired({
        type: productCurrency as 'hearts' | 'gems' | 'pulsepoints',
        amount: productCost,
        current: userCurrency
      });
      setShowCurrencyWarning(true);
      return;
    }

    setPurchasingItem(product.id);

    try {
      // Deduct currency
      await onPurchase(
        product.id,
        productCurrency as 'xp' | 'gems' | 'pulsepoints',
        productCost,
        { type: 'xp', amount: 0 }
      );

      // Sync PulsePoints to Firebase if spent
      if (productCurrency === 'pulsepoints' && userId) {
        const { UserService } = await import('@/services/userService');
        await UserService.updateUserPulsepoints(userId, -productCost);
      }

      // Prepare purchased items for confirmation popup
      // Check if we have Firestore data for this product
      const firestoreProduct = firestoreProducts.find(fp => fp.id === product.id);
      
      // Priority order: Firestore downloadUrl > Product downloadUrl > null
      // Firestore is the source of truth for URLs
      let effectiveDownloadUrl: string | null = null;
      
      if (firestoreProduct?.downloadUrl) {
        effectiveDownloadUrl = firestoreProduct.downloadUrl;
        console.log('✅ Using Firestore downloadUrl:', effectiveDownloadUrl);
      } else if ('downloadUrl' in product && product.downloadUrl) {
        effectiveDownloadUrl = product.downloadUrl;
        console.log('⚠️ Firestore URL missing, using product data URL:', effectiveDownloadUrl);
      } else {
        console.error('❌ No download URL found for product:', product.id, product.name);
      }
      
      const emailOption = 'emailOption' in product ? product.emailOption : false;
      
      console.log('🔵 Product purchase - URL resolution:', {
        productId: product.id,
        productName: product.name,
        hasFirestoreProduct: !!firestoreProduct,
        firestoreUrl: firestoreProduct?.downloadUrl || 'NOT FOUND',
        productUrl: ('downloadUrl' in product ? product.downloadUrl : 'NOT FOUND'),
        finalUrl: effectiveDownloadUrl || 'NO URL AVAILABLE',
        emailOption,
        isValidUrl: !!effectiveDownloadUrl && effectiveDownloadUrl.startsWith('http')
      });
      
      // Validate we have minimum required data
      if (!product.id) {
        console.error('❌ Product missing ID:', product);
        toast({
          title: 'Purchase Error',
          description: 'Product data is incomplete. Please try again.',
          variant: 'destructive'
        });
        return;
      }

      if (!effectiveDownloadUrl) {
        console.error('❌ Product missing download URL:', product.id, product.name);
        toast({
          title: 'Download URL Missing',
          description: 'This product is not yet available for download. Please contact support.',
          variant: 'destructive'
        });
        return;
      }

      const purchasedItemsList: PurchasedItem[] = [{
        type: 'digital',
        amount: 1,
        name: product.name,
        description: product.description,
        downloadUrl: effectiveDownloadUrl,
        fileSize: product.fileSize || 'Unknown',
        productId: product.id
      }];
      
      setPurchasedItems(purchasedItemsList);
      setPendingDownloadUrl(effectiveDownloadUrl || null);
      setShowConfirmation(true);

      // Add to download history
      if (effectiveDownloadUrl && product.id) {
        const productName = product.name;
        const productCategory = 'category' in product ? product.category : 'digital';
        
        addToDownloadHistory({
          id: product.id,
          name: productName,
          type: 'digital',
          downloadUrl: effectiveDownloadUrl,
          purchaseDate: new Date().toISOString(),
          fileSize: product.fileSize || 'Unknown',
          description: product.description,
          category: productCategory,
          price: productCost,
          currency: productCurrency
        });
        
        // Also track in download tracking service for integration
        try {
          const { downloadTrackingService } = await import('@/services/downloadTrackingService');
          await downloadTrackingService.trackDigitalProduct(
            userId || 'guest',
            product.id,
            productName,
            effectiveDownloadUrl,
            product.fileSize
          );
          console.log('✅ Download tracked in download service');
        } catch (error) {
          console.error('⚠️ Failed to track download:', error);
        }
        
        // Store current user ID for download history
        if (userId) {
          localStorage.setItem('current-user-id', userId);
        }

        // Save purchase to Firestore for permanent tracking
        try {
          await purchaseHistoryService.recordPurchase(userId, {
            purchaseType: 'digital_product',
            productId: product.id,
            productName: productName,
            digitalProductId: product.id,
            amountPaid: productCost,
            currency: productCurrency.toUpperCase(),
            downloadUrl: effectiveDownloadUrl || '',
            downloadCount: 0,
            fileSize: product.fileSize || '',
            fileFormat: productCategory.toUpperCase() || 'PDF',
            purchaseDate: new Date(),
            isActive: true
          });
          console.log('✅ Purchase tracked in Firestore');
          
          // Track daily task progress
          await trackDigitalProductPurchase(product.id, product.type || 'digital');
          console.log('✅ Daily task progress updated');
        } catch (error) {
          console.error('⚠️ Failed to track purchase:', error);
          // Don't block the purchase flow if tracking fails
        }
      }

      // Play success sound
      playSwooshSound();
    } catch (error) {
      toast({
        title: 'Purchase Failed',
        description: error instanceof Error ? error.message : 'Something went wrong',
        variant: 'destructive'
      });
    } finally {
      setPurchasingItem(null);
    }
  };

  // Handle combo offer purchase (real money via Google Play/Razorpay)
  const handleComboPurchase = async (offer: ComboOffer) => {
    if (!userId) {
      toast({
        title: 'Sign In Required',
        description: 'Please sign in to purchase combo offers',
        variant: 'destructive'
      });
      return;
    }

    // Check if reviewer account - grant free access
    const currentUser = auth.currentUser;
    const isReviewer = currentUser?.email === 'epulsepoints@gmail.com';
    
    if (isReviewer) {
      setPurchasingItem(offer.id);
      
      try {
        // Credit all bonuses for reviewer
        if (offer.bonusGems) {
          await onPurchase('combo-gems-reviewer', 'gems', -offer.bonusGems, { type: 'gems', amount: offer.bonusGems });
        }
        if (offer.bonusPulsePoints) {
          await onPurchase('combo-pp-reviewer', 'pulsepoints', -offer.bonusPulsePoints, { type: 'pulsepoints', amount: offer.bonusPulsePoints });
        }
        if (offer.bonusHearts) {
          // Hearts need to be credited via game state update (not onPurchase)
          console.log(`✅ Would add ${offer.bonusHearts} Hearts for reviewer (update via game state)`);
        }
        if (offer.bonusXP) {
          // Add XP using gameState if available
          console.log(`✅ Would add ${offer.bonusXP} XP for reviewer (implement XP credit)`);
        }
        if (offer.bonusEcgAnalyses) {
          console.log(`✅ Would add ${offer.bonusEcgAnalyses} ECG Analyses for reviewer (implement analyses credit)`);
        }
        
        toast({
          title: '🎉 Reviewer Access Granted!',
          description: `${offer.name} bonuses credited to your account for free!`,
          variant: 'default'
        });
        
        // Record reviewer "purchase"
        await purchaseHistoryService.recordPurchase(userId, {
          purchaseType: 'combo_offer',
          productId: offer.id,
          productName: offer.name + ' (Reviewer Access)',
          bonusGems: offer.bonusGems,
          bonusPulsePoints: offer.bonusPulsePoints,
          bonusHearts: offer.bonusHearts,
          bonusXP: offer.bonusXP,
          bonusEcgAnalyses: offer.bonusEcgAnalyses,
          amountPaid: 0,
          currency: 'INR',
          downloadUrl: '',
          downloadCount: 0,
          fileSize: '',
          fileFormat: '',
          purchaseDate: new Date(),
          isActive: true
        });
      } catch (error) {
        console.error('❌ Error granting reviewer access:', error);
        toast({
          title: 'Error',
          description: 'Failed to grant reviewer access. Check console.',
          variant: 'destructive'
        });
      } finally {
        setPurchasingItem(null);
      }
      
      return;
    }

    // Production: Use RevenueCat offerings for combo purchases
    console.log('🛒 Buy clicked (combo):', offer.id, offer.name);
    setPurchasingItem(offer.id);

    try {
      // 1. Find the package using helper function (matches on product.identifier)
      console.log('🔍 Resolving package for product ID:', offer.productId);
      const selectedPackage = findPackageByProductId(offerings, offer.productId);
      
      console.log('📦 Resolved package:', selectedPackage?.identifier || 'NOT FOUND');
      console.log('📦 Package product ID:', selectedPackage?.product?.identifier || 'NOT FOUND');
      
      if (!offerings?.current) {
        console.error('❌ No current offering available');
        throw new Error('RevenueCat offerings not loaded. Please try again.');
      }

      logOfferingDetails(offerings);
      
      console.log('🎁 Combo Purchase Details:', {
        offerId: offer.id,
        productId: offer.productId,
        selectedPackage: selectedPackage?.identifier,
        selectedProductId: selectedPackage?.product?.identifier
      });
      
      if (!selectedPackage) {
        // Explicitly show error if package not found
        console.error('❌ CRITICAL: Package not found in offerings!');
        console.error('❌ Product ID requested:', offer.productId);
        console.error('❌ Available packages:', offerings.current?.availablePackages?.map(p => ({
          identifier: p.identifier,
          productId: p.product?.identifier
        })));
        
        toast({
          title: 'Product Not Available',
          description: `The product "${offer.name}" is not available in your region or the store is not configured correctly. Product ID: ${offer.productId}`,
          variant: 'destructive'
        });
        
        setPurchasingItem(null);
        return;
      }
      
      // Use RevenueCat package purchase
      console.log('✅ Using RevenueCat package purchase:', selectedPackage.identifier);
      console.log('🚀 Triggering purchase...');
      
      const result = await purchasePackage(selectedPackage);
      
      console.log('📊 Purchase result:', result);
      
      if (!result.success) {
        console.error('❌ Purchase failed:', result.error);
        throw new Error(result.error || 'Purchase failed');
      }
        
      // Use product rewards mapping if available
      const productId = result.productIdentifier || offer.productId;
      const mappedRewards = PRODUCT_REWARDS[productId];
      
      if (mappedRewards) {
        console.log('🎯 Using mapped rewards for', productId, mappedRewards);
        
        // Credit rewards from mapping
        if (mappedRewards.hearts) {
          await addHearts(mappedRewards.hearts, 'combo_purchase');
          addReward('hearts', mappedRewards.hearts, 'combo');
        }
        if (mappedRewards.gems) {
          await addGems(mappedRewards.gems, 'combo_purchase');
          addReward('gems', mappedRewards.gems, 'combo');
        }
        if (mappedRewards.pulsepoints) {
          await addPulsePoints(mappedRewards.pulsepoints, 'combo_purchase');
          addReward('pulsepoints', mappedRewards.pulsepoints, 'combo');
        }
        if (mappedRewards.xp) {
          // Add XP if you have the method
          console.log(`✅ Would add ${mappedRewards.xp} XP`);
        }
        
        // Skip manual bonus crediting since we used mapping
      } else {
        // No mapping found - credit bonuses manually from offer
        console.log('📋 Using offer bonuses directly (no mapping found)');
        
        if (offer.bonusGems) {
          await onPurchase('combo-gems', 'gems', -offer.bonusGems, { type: 'gems', amount: offer.bonusGems });
        }
        if (offer.bonusPulsePoints) {
          await onPurchase('combo-pp', 'pulsepoints', -offer.bonusPulsePoints, { type: 'pulsepoints', amount: offer.bonusPulsePoints });
        }
        if (offer.bonusHearts) {
          // Hearts need to be credited via game state update (not onPurchase)
          console.log(`✅ Would add ${offer.bonusHearts} Hearts for production (implement hearts credit via gameState)`);
        }
        if (offer.bonusXP) {
          await onPurchase('combo-xp', 'xp', -offer.bonusXP, { type: 'xp', amount: offer.bonusXP });
        }
        if (offer.bonusEcgAnalyses) {
          // ECG Analyses need to be credited via game state update (not onPurchase)
          console.log(`✅ Would add ${offer.bonusEcgAnalyses} ECG Analyses for production (implement analyses credit via gameState)`);
        }
      }

      // 3. Get the digital product (only if included in bundle)
      const product = offer.digitalProductId ? digitalProducts.find(p => p.id === offer.digitalProductId) : null;
      
      // 4. Save purchase to Firestore
      await purchaseHistoryService.recordPurchase(userId, {
        purchaseType: 'combo_offer',
        productId: offer.id,
        productName: offer.name,
        digitalProductId: offer.digitalProductId,
        bonusGems: offer.bonusGems,
        bonusPulsePoints: offer.bonusPulsePoints,
        bonusHearts: offer.bonusHearts,
        bonusXP: offer.bonusXP,
        bonusEcgAnalyses: offer.bonusEcgAnalyses,
        amountPaid: offer.comboPrice,
        currency: offer.currency,
        downloadUrl: product?.downloadUrl || '',
        downloadCount: 0,
        fileSize: product?.fileSize || '',
        fileFormat: 'PDF',
        purchaseDate: new Date(),
        isActive: true
      });

      // 5. Show confirmation
      setPurchasedItems([
        {
          type: 'digital',
          amount: 1,
          name: product?.name || offer.digitalProductName,
          downloadUrl: product?.downloadUrl,
          productId: product?.id,
          fileSize: product?.fileSize
        },
        ...(offer.bonusGems ? [{ type: 'gems' as const, amount: offer.bonusGems, name: 'Bonus Gems' }] : []),
        ...(offer.bonusPulsePoints ? [{ type: 'pulsepoints' as const, amount: offer.bonusPulsePoints, name: 'Bonus PulsePoints' }] : []),
        ...(offer.bonusHearts ? [{ type: 'hearts' as const, amount: offer.bonusHearts, name: 'Bonus Hearts' }] : [])
      ]);
      setShowConfirmation(true);

      playRewardSound();
      toast({
        title: '🎉 Combo Purchased!',
        description: `You got ${offer.digitalProductName} + bonuses!`,
        variant: 'default'
      });
    } catch (error) {
      console.error('❌ Combo purchase failed:', error);
      toast({
        title: 'Purchase Failed',
        description: error instanceof Error ? error.message : 'Something went wrong',
        variant: 'destructive'
      });
    } finally {
      setPurchasingItem(null);
    }
  };

  // Handle ICU procedure purchases
  const handleIcuPurchase = async (product: ICUProduct, procedureId?: number) => {
    if (!userId) {
      toast({
        title: 'Login Required',
        description: 'Please login to purchase ICU procedures',
        variant: 'destructive'
      });
      return;
    }

    setPurchasingItem(product.id);
    
    try {
      let success = false;
      
      if (product.type === 'single' && procedureId) {
        success = await icuPurchaseService.purchaseSingleProcedure(userId, procedureId);
      } else if (product.type === 'all') {
        success = await icuPurchaseService.purchaseAllProcedures(userId);
      }
      
      if (success) {
        // Show success message
        toast({
          title: '🎉 Purchase Successful!',
          description: `${product.name} unlocked successfully!`,
          variant: 'default'
        });
        
        // Play success sound
        playRewardSound();
        
        // Show confirmation
        const purchasedItemsList: PurchasedItem[] = [{
          type: 'digital',
          amount: 1,
          name: product.name,
          description: product.description,
          downloadUrl: undefined // ICU procedures don't have download URLs
        }];
        
        setPurchasedItems(purchasedItemsList);
        setShowConfirmation(true);
      } else {
        throw new Error('Purchase failed');
      }
    } catch (error) {
      console.error('❌ ICU purchase failed:', error);
      toast({
        title: 'Purchase Failed',
        description: error instanceof Error ? error.message : 'Something went wrong',
        variant: 'destructive'
      });
    } finally {
      setPurchasingItem(null);
    }
  };


  // Helper function to get current tab info
  const getCurrentTabInfo = () => {
    const tabMap = {
      'all': { emoji: '🛍️', label: 'Everything' },
      'digital': { emoji: '📱', label: 'Digital' },
      'combos': { emoji: '🎁', label: 'Bundles' },
      'hearts': { emoji: '💖', label: 'Hearts' },
      'gems': { emoji: '💎', label: 'Gems' },
      'pulsepoints': { emoji: '⚡', label: 'PulsePoints' },
      'merch': { emoji: '👕', label: 'Merch' },
      'refills': { emoji: '🔄', label: 'Refills' },
      'icu': { emoji: '🏥', label: 'ICU Training' }
    };
    return tabMap[selectedTab] || { emoji: '🛍️', label: 'All' };
  };

  const handleTabSelect = (tab: typeof selectedTab) => {
    setSelectedTab(tab);
    setFilterExpanded(false); // Auto-collapse after selection
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gradient-to-br from-orange-50 via-orange-100 to-orange-200">
      {/* Minimal Hero Header */}
      <div className="relative bg-gradient-to-br from-orange-500 via-orange-600 to-red-500 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl" />
        </div>
        
        {/* Close Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="absolute top-4 right-4 text-white hover:bg-white/20 rounded-full w-10 h-10 p-0 backdrop-blur-sm bg-white/10 z-10"
        >
          <X className="w-5 h-5" />
        </Button>
        
        <div className="relative max-w-7xl mx-auto px-4 md:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h1 
                className="text-2xl md:text-3xl font-black text-white mb-1"
                style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}
              >
                Shop
              </h1>
              <p className="text-white/80 text-sm font-medium">Hearts, gems & premium content</p>
            </div>

            {/* Larger Happy Mascot */}
            <div className="flex-shrink-0">
              <img 
                src="/images/mascots/dr_pulse_happy.png" 
                alt="Dr. Pulse Happy"
                className="w-20 h-20 md:w-28 md:h-28 object-contain drop-shadow-lg"
                onError={(e) => {
                  e.currentTarget.src = '/images/mascots/Dr.%20Pulse_notes.png';
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Compact Collapsible Filter */}
      <div className="sticky top-0 z-40 bg-gradient-to-br from-emerald-500 via-blue-500 to-purple-600 shadow-lg">
        <div className="max-w-4xl mx-auto px-4">
          {!filterExpanded ? (
            // Compact Filter Bar
            <div className="py-3">
              <div className="flex items-center justify-between bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{getCurrentTabInfo().emoji}</span>
                  <span className="text-sm font-bold text-white">{getCurrentTabInfo().label}</span>
                </div>
                <button
                  onClick={() => setFilterExpanded(true)}
                  className="flex items-center gap-1 bg-white/20 hover:bg-white/30 rounded-full px-3 py-1.5 transition-all duration-200"
                >
                  <Filter className="w-4 h-4 text-white" />
                  <span className="text-xs text-white font-medium">Filter</span>
                </button>
              </div>
            </div>
          ) : (
            // Expanded Filter Section (More Compact)
            <div className="py-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-white" style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}>
                  Choose Category
                </h3>
                <button
                  onClick={() => setFilterExpanded(false)}
                  className="bg-white/20 hover:bg-white/30 rounded-full p-1.5 transition-all duration-200"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>
              
              <div className="grid grid-cols-3 gap-2">
                {[
                  { 
                    id: 'all', 
                    label: 'Everything', 
                    emoji: '🛍️', 
                    gradient: 'from-purple-400 to-pink-400',
                    description: 'All items'
                  },
                  { 
                    id: 'digital', 
                    label: 'Digital', 
                    emoji: '📱', 
                    gradient: 'from-indigo-400 to-purple-400',
                    description: 'PDFs & Guides'
                  },
                  { 
                    id: 'combos', 
                    label: 'Bundles', 
                    emoji: '🎁', 
                    gradient: 'from-orange-400 to-red-400',
                    description: 'Best Value'
                  },
                  { 
                    id: 'hearts', 
                    label: 'Hearts', 
                    emoji: '💖', 
                    gradient: 'from-red-400 to-pink-400',
                    description: 'Keep Playing'
                  },
                  { 
                    id: 'gems', 
                    label: 'Gems', 
                    emoji: '💎', 
                    gradient: 'from-blue-400 to-cyan-400',
                    description: 'Premium'
                  },
                  { 
                    id: 'icu', 
                    label: 'ICU Training', 
                    emoji: '🏥', 
                    gradient: 'from-green-400 to-emerald-400',
                    description: 'Medical Procedures'
                  },
                  { 
                    id: 'pulsepoints', 
                    label: 'PulsePoints', 
                    emoji: '⚡', 
                    gradient: 'from-yellow-400 to-orange-400',
                    description: 'Ultimate'
                  }
                ].map((category) => (
                  <button
                    key={category.id}
                    onClick={() => handleTabSelect(category.id as any)}
                    className={cn(
                      'relative p-3 rounded-2xl transition-all duration-300 text-center overflow-hidden border backdrop-blur-sm',
                      selectedTab === category.id
                        ? 'border-white bg-white/25 transform scale-105 shadow-md'
                        : 'border-white/20 bg-white/10 hover:bg-white/15 hover:scale-102'
                    )}
                    style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}
                  >
                    <div className="absolute inset-0 opacity-10">
                      <div className={`w-full h-full bg-gradient-to-br ${category.gradient}`}></div>
                    </div>
                    <div className="relative z-10">
                      <div className="text-xl mb-1">{category.emoji}</div>
                      <h4 className="text-xs font-bold text-white leading-tight">{category.label}</h4>
                      <p className="text-xs text-white/70 mt-0.5">{category.description}</p>
                      {selectedTab === category.id && (
                        <div className="mt-1">
                          <div className="w-1.5 h-1.5 bg-white rounded-full mx-auto animate-pulse"></div>
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
              
              <div className="flex items-center justify-center gap-2 pt-2">
                <div className="flex items-center gap-1 bg-white/10 backdrop-blur-sm rounded-full px-2 py-1 border border-white/20">
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></div>
                  <span className="text-xs font-medium text-white/90">Active</span>
                </div>
                <div className="flex items-center gap-1 bg-white/10 backdrop-blur-sm rounded-full px-2 py-1 border border-white/20">
                  <span className="text-xs font-medium text-white/90">💎 {userStats.gems || 0} • 💖 {userStats.hearts || 0}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 py-6 pb-20 bg-gray-50 min-h-[60vh]">
        <div className="max-w-2xl mx-auto space-y-6">
          
          {/* Combo Offers - Mobile First */}
          {filteredComboOffers.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 px-2">
                <Gift className="w-5 h-5 text-orange-600" />
                <h3 className="text-lg font-bold text-gray-900" style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}>
                  {selectedTab === 'all' ? 'Featured Bundles' : 'Bundle Deals'}
                </h3>
                <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                  Best Value
                </Badge>
              </div>
              
              <div className="space-y-3">
                {loadingCombos ? (
                  <div className="text-center py-8 bg-white rounded-3xl">
                    <div className="animate-spin w-8 h-8 border-4 border-orange-400 border-t-transparent rounded-full mx-auto mb-3"></div>
                    <p className="text-gray-500 font-medium text-sm">Loading bundles...</p>
                  </div>
                ) : (
                  filteredComboOffers
                    .filter(offer => offer.id && offer.id.trim() !== '')
                    .map((offer, index) => {
                    const isPurchasing = purchasingItem === offer.id;

                    return (
                      <div
                        key={offer.id}
                        className="group relative bg-white rounded-3xl overflow-hidden cursor-pointer transition-all duration-300 shadow-lg hover:shadow-xl border border-orange-100 hover:border-orange-200"
                        onClick={() => !isPurchasing && handleComboPurchase(offer)}
                      >
                        <div className="p-4">
                          <div className="flex gap-4">
                            {/* Savings Badge */}
                            <div className="w-16 h-16 flex-shrink-0 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl flex flex-col items-center justify-center">
                              <span className="text-xs font-bold text-white">{offer.savingsPercent}%</span>
                              <span className="text-xs font-bold text-white/80">OFF</span>
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between mb-2 gap-2">
                                <h4 className="font-bold text-sm sm:text-base text-gray-900 leading-tight flex-1 min-w-0" style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}>
                                  {offer.name}
                                </h4>
                                {offer.badge && (
                                  <Badge className={cn(
                                    "text-xs font-bold px-2 py-1 rounded-full flex-shrink-0",
                                    offer.badge === 'BEST_VALUE' && 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white',
                                    offer.badge === 'POPULAR' && 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white',
                                    offer.badge === 'LIMITED' && 'bg-gradient-to-r from-purple-500 to-pink-500 text-white',
                                    offer.badge === 'NEW' && 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white'
                                  )}>
                                    {offer.badge === 'BEST_VALUE' && '⭐ Best'}
                                    {offer.badge === 'POPULAR' && '🔥 Hot'}
                                    {offer.badge === 'LIMITED' && '⏰ Limited'}
                                    {offer.badge === 'NEW' && '✨ New'}
                                  </Badge>
                                )}
                              </div>
                              
                              <p className="text-sm text-gray-600 mb-3 line-clamp-2">{offer.description}</p>

                              {/* What's Included - Compact */}
                              <div className="flex flex-wrap gap-1 mb-3">
                                {offer.digitalProductId && offer.digitalProductName && (
                                  <div className="flex items-center gap-1 bg-indigo-50 px-2 py-1 rounded-lg">
                                    <FileText className="w-3 h-3 text-indigo-600" />
                                    <span className="text-xs text-indigo-700 font-medium truncate">PDF Guide</span>
                                  </div>
                                )}
                                {(offer.bonusGems || 0) > 0 && (
                                  <div className="flex items-center gap-1 bg-blue-50 px-2 py-1 rounded-lg">
                                    <Diamond className="w-3 h-3 text-blue-600" />
                                    <span className="text-xs text-blue-700 font-medium">+{offer.bonusGems?.toLocaleString()}</span>
                                  </div>
                                )}
                                {(offer.bonusPulsePoints || 0) > 0 && (
                                  <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-lg">
                                    <Zap className="w-3 h-3 text-yellow-600" />
                                    <span className="text-xs text-yellow-700 font-medium">+{offer.bonusPulsePoints} PP</span>
                                  </div>
                                )}
                                {(offer.bonusHearts || 0) > 0 && (
                                  <div className="flex items-center gap-1 bg-red-50 px-2 py-1 rounded-lg">
                                    <Heart className="w-3 h-3 text-red-600" />
                                    <span className="text-xs text-red-700 font-medium">+{offer.bonusHearts}</span>
                                  </div>
                                )}
                              </div>

                              {/* Price and CTA */}
                              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4">
                                <div className="flex items-baseline gap-2">
                                  <span className="text-xs sm:text-sm text-gray-400 line-through">₹{offer.originalPrice}</span>
                                  <span className="text-lg sm:text-xl font-black text-orange-600">₹{offer.comboPrice}</span>
                                </div>
                                <Button
                                  size="sm"
                                  disabled={isPurchasing}
                                  className="rounded-2xl font-bold text-xs px-3 sm:px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-md hover:shadow-lg w-full sm:w-auto min-w-[70px]"
                                  style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}
                                >
                                  {isPurchasing ? (
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                  ) : (
                                    <div className="flex items-center gap-1 justify-center">
                                      <ShoppingBag className="w-3 h-3 flex-shrink-0" />
                                      <span className="whitespace-nowrap">Get</span>
                                    </div>
                                  )}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Digital Products Grid - Mobile First */}
          {filteredDigitalProducts.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 px-2">
                <Download className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-gray-900" style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}>
                  Digital Products
                </h3>
                <Badge className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2 py-1 rounded-full">
                  {filteredDigitalProducts.length}
                </Badge>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {filteredDigitalProducts
                  .filter(product => product.id && product.id.trim() !== '')
                  .map((product, index) => {
                  const Icon = getIconComponent(product.icon);
                  const isPurchasing = purchasingItem === product.id;
                  const affordable = canAffordProduct(product);
                  
                  // Try to get Firestore image first, then fallback to static
                  const productImage = getProductImage(product, firestoreProducts);
                  
                  // Enhanced debugging
                  console.log(`🖼️ === PRODUCT DEBUG ===`);
                  console.log(`🖼️ Product: "${product.name}" (ID: ${product.id})`);
                  console.log(`💰 Currency: ${product.currency}, Cost: ${product.cost}`);
                  console.log(`💰 User Stats: PulsePoints=${userStats.pulsepoints}, Gems=${userStats.gems}, XP=${userStats.xp}`);
                  console.log(`💰 Affordable: ${affordable}`);
                  console.log(`🖼️ Final image URL: ${productImage || 'NULL - No image found'}`);
                  console.log(`🖼️ Original product.image: ${product.image || 'undefined'}`);
                  console.log(`🖼️ Mapping lookup: ${PRODUCT_IMAGE_MAPPING[product.id] || 'No mapping found'}`);
                  console.log(`🖼️ Firestore products count: ${firestoreProducts.length}`);
                  console.log(`🖼️ Firestore match: ${firestoreProducts.find(fp => fp.id === product.id) ? 'Found' : 'Not found'}`);
                  console.log(`🖼️ ========================`);

                  return (
                    <div
                      key={product.id}
                      className={cn(
                        'group relative bg-white rounded-3xl overflow-hidden transition-all duration-300 border-2',
                        affordable ? 'shadow-lg hover:shadow-xl cursor-pointer border-transparent hover:border-indigo-200 transform hover:scale-[1.02]' : 'opacity-60 border-gray-100',
                      )}
                      onClick={() => affordable && !isPurchasing && handleProductPurchase(product)}
                    >
                      <div className="flex gap-4 p-4">
                        {/* Product Image with Enhanced Error Handling */}
                        <div className="relative w-20 h-20 flex-shrink-0 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl overflow-hidden">
                          {productImage ? (
                            <>
                              <img 
                                src={productImage} 
                                alt={product.name} 
                                className="w-full h-full object-cover" 
                                onError={(e) => {
                                  console.log(`❌ Image failed to load: ${productImage}`);
                                  console.log(`❌ Error details:`, e);
                                  // Hide failed image and show fallback
                                  e.currentTarget.style.display = 'none';
                                  const fallbackDiv = e.currentTarget.nextElementSibling as HTMLDivElement;
                                  if (fallbackDiv) {
                                    fallbackDiv.style.display = 'flex';
                                    console.log(`🔄 Switched to fallback icon for ${product.name}`);
                                  }
                                }}
                                onLoad={(e) => {
                                  console.log(`✅ Image loaded successfully: ${productImage}`);
                                  console.log(`✅ Image dimensions:`, e.currentTarget.naturalWidth, 'x', e.currentTarget.naturalHeight);
                                }}
                              />
                              {/* Fallback icon (hidden when image loads successfully) */}
                              <div 
                                className="absolute inset-0 w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-100 to-purple-100"
                                style={{ display: 'none' }}
                              >
                                <Icon className="w-10 h-10 text-indigo-600" />
                              </div>
                            </>
                          ) : (
                            // No image URL provided, show icon immediately
                            <div className="w-full h-full flex items-center justify-center">
                              <Icon className="w-10 h-10 text-indigo-600" />
                            </div>
                          )}
                          {product.popular && (
                            <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                              <span className="text-xs">🔥</span>
                            </div>
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-2 gap-2">
                            <h4 className="font-bold text-sm sm:text-base text-gray-900 leading-tight flex-1 min-w-0" style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}>
                              {product.name}
                            </h4>
                            <div className="flex items-center gap-1 bg-indigo-50 px-2 py-1 rounded-full flex-shrink-0 min-w-fit">
                              {product.currency === 'pulsepoints' ? (
                                <Diamond className="w-3 h-3 text-purple-600" />
                              ) : product.currency === 'gems' ? (
                                <Diamond className="w-3 h-3 text-blue-600" />
                              ) : (
                                <Star className="w-3 h-3 text-yellow-600" />
                              )}
                              <span className="font-bold text-xs text-gray-700 whitespace-nowrap">{product.cost}</span>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
                          
                          {/* Action Button */}
                          <Button
                            size="sm"
                            disabled={!affordable || isPurchasing}
                            className={cn(
                              'w-full rounded-2xl font-bold text-xs sm:text-sm h-9 sm:h-10 transition-all duration-200',
                              affordable
                                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-md hover:shadow-lg'
                                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            )}
                            style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}
                          >
                            {isPurchasing ? (
                              <div className="flex items-center gap-1 sm:gap-2 justify-center">
                                <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                <span className="text-xs sm:text-sm">Unlocking...</span>
                              </div>
                            ) : affordable ? (
                              <div className="flex items-center gap-1 sm:gap-2 justify-center">
                                <Download className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                                <span className="text-xs sm:text-sm whitespace-nowrap">
                                  {product.currency === 'pulsepoints' ? 'Get for 1 PulsePoint' : 'Unlock Now'}
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1 justify-center">
                                <span className="text-xs">🔒</span>
                                <span className="text-xs truncate">
                                  {product.currency === 'pulsepoints' ? 'Get for 1 PulsePoint' : 
                                  `Need ${product.cost - (product.currency === 'gems' ? userStats.gems : userStats.xp)} more ${product.currency === 'gems' ? 'gems' : 'XP'}`}
                                </span>
                              </div>
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Currency Items - Mobile First Grid */}
          {filteredItems.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 px-2">
                <Sparkles className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold text-gray-900" style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}>
                  {selectedTab === 'hearts' ? 'Hearts' : selectedTab === 'gems' ? 'Gems' : selectedTab === 'pulsepoints' ? 'PulsePoints' : 'Quick Refills'}
                </h3>
                <Badge className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded-full">
                  {filteredItems.length}
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredItems
                  .filter(item => item.id && item.id.trim() !== '')
                  .map((item, index) => {
                  const Icon = item.icon;
                  const affordable = canAfford(item);
                  const isPurchasing = purchasingItem === item.id;

                  return (
                    <div
                      key={item.id}
                      className={cn(
                        'group relative bg-white rounded-3xl overflow-hidden transition-all duration-300 border-2',
                        affordable
                          ? 'shadow-lg hover:shadow-xl cursor-pointer border-transparent transform hover:scale-[1.02]'
                          : 'opacity-60 border-gray-100',
                        item.bestValue && 'ring-2 ring-emerald-200 ring-offset-2',
                        item.reward.type === 'hearts' && affordable && 'hover:border-red-200',
                        item.reward.type === 'gems' && affordable && 'hover:border-blue-200',
                        item.reward.type === 'pulsepoints' && affordable && 'hover:border-purple-200'
                      )}
                      onClick={() => affordable && !isPurchasing && handlePurchase(item)}
                    >
                      <div className="p-4">
                        {/* Header with Icon and Badge */}
                        <div className="flex items-start justify-between mb-3">
                          <div className={cn(
                            'w-12 h-12 rounded-2xl flex items-center justify-center',
                            item.reward.type === 'hearts' && 'bg-gradient-to-br from-red-100 to-pink-100',
                            item.reward.type === 'gems' && 'bg-gradient-to-br from-blue-100 to-cyan-100',
                            item.reward.type === 'xp' && 'bg-gradient-to-br from-yellow-100 to-orange-100',
                            item.reward.type === 'ecgAnalysis' && 'bg-gradient-to-br from-purple-100 to-indigo-100',
                            item.reward.type === 'pulsepoints' && 'bg-gradient-to-br from-indigo-100 to-purple-100'
                          )}>
                            <Icon className={cn(
                              'w-6 h-6',
                              item.reward.type === 'hearts' && 'text-red-500',
                              item.reward.type === 'gems' && 'text-blue-500',
                              item.reward.type === 'xp' && 'text-yellow-600',
                              item.reward.type === 'ecgAnalysis' && 'text-purple-600',
                              item.reward.type === 'pulsepoints' && 'text-indigo-600'
                            )} />
                          </div>
                          
                          {/* Badges */}
                          {item.bestValue && (
                            <Badge className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-0 text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                              ⭐ Best
                            </Badge>
                          )}
                          {item.popular && !item.bestValue && (
                            <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white border-0 text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                              🔥 Hot
                            </Badge>
                          )}
                        </div>

                        {/* Content */}
                        <div className="mb-4">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-bold text-base text-gray-900" style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}>
                              {item.name}
                            </h4>
                            <div className={cn(
                              'flex items-center gap-1 px-2 py-1 rounded-full',
                              item.currency === 'money' ? 'bg-emerald-50' : 'bg-gray-50'
                            )}>
                              {item.currency === 'money' ? (
                                <span className="font-black text-base text-emerald-600" style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}>
                                  {item.priceDisplay}
                                </span>
                              ) : item.currency === 'gems' ? (
                                <>
                                  <Diamond className="w-3 h-3 text-blue-500" />
                                  <span className="font-bold text-xs text-gray-900">{item.cost}</span>
                                </>
                              ) : (
                                <>
                                  <Star className="w-3 h-3 text-yellow-500" />
                                  <span className="font-bold text-xs text-gray-900">{item.cost}</span>
                                </>
                              )}
                            </div>
                          </div>
                          <p className="text-sm text-gray-600">{item.description}</p>
                        </div>

                        {/* CTA Button */}
                        <Button
                          size="sm"
                          disabled={!affordable || isPurchasing}
                          className={cn(
                            'w-full rounded-2xl font-bold text-xs sm:text-sm h-9 sm:h-10 transition-all duration-200',
                            item.currency === 'money'
                              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-md hover:shadow-lg'
                              : affordable
                              ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-md hover:shadow-lg'
                              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          )}
                          style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}
                        >
                          {isPurchasing ? (
                            <div className="flex items-center gap-1 sm:gap-2 justify-center">
                              <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              <span className="text-xs sm:text-sm">Processing...</span>
                            </div>
                          ) : affordable ? (
                            <div className="flex items-center gap-1 sm:gap-2 justify-center">
                              {item.currency === 'money' ? <ShoppingBag className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" /> : <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />}
                              <span className="text-xs sm:text-sm whitespace-nowrap">{item.currency === 'money' ? 'Buy Now' : 'Get Now'}</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 justify-center">
                              <span className="text-xs">🔒</span>
                              <span className="text-xs truncate">Not Enough {item.currency === 'xp' ? 'XP' : 'Gems'}</span>
                            </div>
                          )}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ICU Procedures Section */}
          {filteredIcuProducts.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 px-2">
                <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-lg">🏥</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900" style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}>
                  ICU Medical Training
                </h3>
                <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                  Professional
                </Badge>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {filteredIcuProducts.map((product, index) => {
                  const isPurchasing = purchasingItem === product.id;
                  const isAllAccess = product.type === 'all';
                  
                  return (
                    <div
                      key={product.id}
                      className={cn(
                        'group relative bg-white rounded-3xl overflow-hidden transition-all duration-300 shadow-lg hover:shadow-xl cursor-pointer border-2',
                        isAllAccess ? 'border-gradient-to-r from-green-400 to-emerald-400' : 'border-transparent hover:border-green-200',
                        'transform hover:scale-[1.02]'
                      )}
                      onClick={() => !isPurchasing && handleIcuPurchase(product, isAllAccess ? undefined : 1)}
                    >
                      {isAllAccess && (
                        <div className="absolute top-4 right-4 z-10">
                          <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">
                            {product.savings}
                          </Badge>
                        </div>
                      )}
                      
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h4 className="font-bold text-lg text-gray-900 mb-2" style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}>
                              {product.name}
                            </h4>
                            <p className="text-gray-600 text-sm mb-3">
                              {product.description}
                            </p>
                          </div>
                          
                          <div className="text-right ml-4">
                            <div className="text-2xl font-black text-green-600">
                              {product.price}
                            </div>
                            {product.type === 'single' && (
                              <div className="text-xs text-gray-500">per procedure</div>
                            )}
                          </div>
                        </div>
                        
                        {/* Features List */}
                        <div className="space-y-1 mb-4">
                          {product.features.slice(0, isAllAccess ? 6 : 3).map((feature, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-sm">
                              <div className="w-1.5 h-1.5 bg-green-500 rounded-full flex-shrink-0" />
                              <span className="text-gray-700">{feature}</span>
                            </div>
                          ))}
                          {isAllAccess && (
                            <div className="flex items-center gap-2 text-sm pt-2">
                              <div className="w-1.5 h-1.5 bg-orange-500 rounded-full flex-shrink-0" />
                              <span className="text-orange-600 font-medium">Regular price: ₹377 (13 × ₹29)</span>
                            </div>
                          )}
                        </div>
                        
                        <Button
                          className={cn(
                            'w-full font-bold py-3 rounded-xl transition-all duration-200',
                            isAllAccess
                              ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white'
                              : 'bg-green-100 text-green-700 hover:bg-green-200',
                            isPurchasing && 'opacity-75 cursor-not-allowed'
                          )}
                          disabled={isPurchasing}
                        >
                          {isPurchasing ? (
                            <div className="flex items-center justify-center gap-2">
                              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                              Processing...
                            </div>
                          ) : (
                            <div className="flex items-center justify-center gap-2">
                              <span>{isAllAccess ? '🔓 Unlock All Procedures' : '🔓 Unlock Procedure'}</span>
                              <span className="text-xs opacity-75">({product.price})</span>
                            </div>
                          )}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

            {/* Physical Products Section - Merch */}
            {filteredPhysicalProducts.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-gradient-to-r from-purple-100 to-pink-100 px-4 py-3 rounded-full">
                    <Package className="w-6 h-6 text-purple-600" />
                    <h3 className="text-2xl font-black text-gray-900" style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}>
                      Merchandise
                    </h3>
                  </div>
                  <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-bold px-3 py-1.5 rounded-full">
                    Coming Soon
                  </Badge>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                  {filteredPhysicalProducts
                    .filter(product => product.id && product.id.trim() !== '')
                    .map((product, index) => {
                    const Icon = product.icon || ShoppingBag;
                    const productName = product.name;
                    const productImage = product.image;

                    return (
                      <div
                        key={product.id}
                        className="relative bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-4 border-2 border-dashed border-purple-200"
                      >
                        <Badge className="absolute top-3 right-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0 z-10 text-xs font-bold px-2 py-1 rounded-full">
                          Soon
                        </Badge>

                        <div className="relative w-full h-28 mb-3 rounded-xl overflow-hidden bg-gradient-to-br from-purple-100 to-pink-100">
                          {productImage && (
                            <img
                              src={productImage}
                              alt={productName}
                              className="w-full h-full object-cover opacity-60"
                              loading="lazy"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          )}
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Icon className="w-12 h-12 text-purple-400" />
                          </div>
                        </div>

                        <h4 className="font-bold text-xs sm:text-sm text-gray-900 mb-2 text-center leading-tight min-h-[2rem]" style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}>
                          {productName}
                        </h4>

                        <Button
                          size="sm"
                          disabled={true}
                          className="rounded-full font-bold px-4 py-2 h-auto w-full bg-gray-200 text-gray-500 cursor-not-allowed text-xs"
                          style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}
                        >
                          Coming Soon
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Empty State */}
            {filteredItems.length === 0 && filteredDigitalProducts.length === 0 && filteredComboOffers.length === 0 && filteredPhysicalProducts.length === 0 && filteredIcuProducts.length === 0 && (
              <div className="px-4 md:px-8 pb-12 max-w-5xl mx-auto">
                <div className="text-center py-20 bg-white rounded-3xl shadow-sm">
                  <img 
                    src="/images/mascots/heart_mascot_thinking.png"
                    alt="Heart thinking"
                    className="w-32 h-32 mx-auto mb-4 opacity-75"
                  />
                  <p className="text-gray-500 text-lg font-semibold" style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}>
                    No items in this category
                  </p>
                  <p className="text-gray-400 text-sm mt-1">
                    Check back soon for new products!
                  </p>
                </div>
              </div>
            )}

            {/* Combo Offers Section - Bundle Deals */}
            {filteredComboOffers.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-gradient-to-r from-orange-100 to-red-100 px-4 py-3 rounded-full">
                    <Gift className="w-6 h-6 text-orange-600" />
                    <h3 className="text-2xl font-black text-gray-900" style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}>
                      Bundle Deals
                    </h3>
                  </div>
                  <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-bold px-3 py-1.5 rounded-full">
                    Best Value
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mt-6">
                  {loadingCombos ? (
                    <div className="col-span-full text-center py-16 bg-white rounded-3xl shadow-sm">
                      <div className="animate-spin w-12 h-12 border-4 border-orange-400 border-t-transparent rounded-full mx-auto mb-4"></div>
                      <p className="text-gray-500 font-medium">Loading bundles...</p>
                    </div>
                  ) : (
                    filteredComboOffers
                      .filter(offer => offer.id && offer.id.trim() !== '')
                      .map((offer, index) => {
                      const Icon = getIconComponent(offer.icon || 'Gift');
                      const isPurchasing = purchasingItem === offer.id;

                      return (
                        <div
                          key={offer.id}
                          className={cn(
                            'relative bg-white rounded-3xl overflow-hidden cursor-pointer transition-all duration-300',
                            'shadow-lg hover:shadow-2xl transform hover:scale-[1.02]',
                            offer.featured && 'ring-2 ring-orange-300'
                          )}
                          onClick={() => !isPurchasing && handleComboPurchase(offer)}
                        >
                          {/* Hero Image Area with Savings Badge */}
                          <div className="relative h-40 bg-gradient-to-br from-orange-400 via-red-400 to-pink-400 flex items-center justify-center overflow-hidden">
                            {/* Decorative circles */}
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full blur-2xl" />
                            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/20 rounded-full blur-2xl" />
                            
                            {/* Savings Badge - Prominent */}
                            <div className="relative z-10 text-center">
                              <div className="bg-white text-orange-600 px-6 py-3 rounded-2xl shadow-xl mb-2">
                                <p className="text-4xl font-black" style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}>
                                  {offer.savingsPercent}%
                                </p>
                                <p className="text-xs font-bold uppercase tracking-wide">OFF</p>
                              </div>
                              
                              {/* Badge overlay */}
                              {offer.badge && (
                                <Badge className={cn(
                                  "border-0 text-xs font-bold px-3 py-1 rounded-full shadow-md",
                                  offer.badge === 'BEST_VALUE' && 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white',
                                  offer.badge === 'POPULAR' && 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white',
                                  offer.badge === 'LIMITED' && 'bg-gradient-to-r from-purple-500 to-pink-500 text-white',
                                  offer.badge === 'NEW' && 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white'
                                )}>
                                  {offer.badge === 'BEST_VALUE' && '⭐ Best Value'}
                                  {offer.badge === 'POPULAR' && '🔥 Most Popular'}
                                  {offer.badge === 'LIMITED' && '⏰ Limited Time'}
                                  {offer.badge === 'NEW' && '✨ New'}
                                </Badge>
                              )}
                            </div>
                          </div>

                          {/* Content Area */}
                          <div className="p-6">
                            {/* Title */}
                          <div className="mb-4">
                            <h4 className="text-xl font-black text-gray-900 mb-2" style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}>
                              {offer.name}
                            </h4>
                            <p className="text-sm text-gray-600 line-clamp-2">{offer.description}</p>
                          </div>

                          {/* What's Included */}
                          <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-4 mb-4 space-y-2 border border-gray-100">
                            <p className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-3">Includes:</p>
                            {offer.digitalProductId && offer.digitalProductName && (
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 bg-indigo-100 rounded-lg">
                                  <FileText className="w-4 h-4 text-indigo-600" />
                                </div>
                                <span className="text-sm text-gray-700 font-medium">{offer.digitalProductName}</span>
                              </div>
                            )}
                            {(offer.bonusGems || 0) > 0 && (
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 bg-blue-100 rounded-lg">
                                  <Diamond className="w-4 h-4 text-blue-600" />
                                </div>
                                <span className="text-sm text-gray-700 font-medium">+{offer.bonusGems?.toLocaleString()} Gems</span>
                              </div>
                            )}
                            {(offer.bonusPulsePoints || 0) > 0 && (
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 bg-yellow-100 rounded-lg">
                                  <Zap className="w-4 h-4 text-yellow-600" />
                                </div>
                                <span className="text-sm text-gray-700 font-medium">+{offer.bonusPulsePoints} PulsePoints</span>
                              </div>
                            )}
                            {(offer.bonusHearts || 0) > 0 && (
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 bg-red-100 rounded-lg">
                                  <Heart className="w-4 h-4 text-red-600" />
                                </div>
                                <span className="text-sm text-gray-700 font-medium">+{offer.bonusHearts} Hearts</span>
                              </div>
                            )}
                            {(offer.bonusXP || 0) > 0 && (
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 bg-purple-100 rounded-lg">
                                  <Sparkles className="w-4 h-4 text-purple-600" />
                                </div>
                                <span className="text-sm text-gray-700 font-medium">+{offer.bonusXP?.toLocaleString()} XP</span>
                              </div>
                            )}
                            {(offer.bonusEcgAnalyses || 0) > 0 && (
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 bg-green-100 rounded-lg">
                                  <Activity className="w-4 h-4 text-green-600" />
                                </div>
                                <span className="text-sm text-gray-700 font-medium">+{offer.bonusEcgAnalyses} ECG Analyses</span>
                              </div>
                            )}
                          </div>

                          {/* Pricing */}
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <p className="text-xs text-gray-500 line-through mb-1">₹{offer.originalPrice}</p>
                              <div className="flex items-baseline gap-1">
                                <span className="text-3xl font-black text-orange-600">₹{offer.comboPrice}</span>
                              </div>
                            </div>
                            {offer.limitedTimeOffer && offer.expiryDate && (
                              <div className="text-right bg-purple-50 px-3 py-2 rounded-xl">
                                <p className="text-xs text-purple-700 font-bold">⏰ Limited Time</p>
                              </div>
                            )}
                          </div>

                          {/* CTA Button */}
                          <Button
                            size="sm"
                            disabled={isPurchasing}
                            className={cn(
                              'w-full rounded-xl font-bold text-xs sm:text-sm py-2 sm:py-3 transition-all duration-200',
                              'bg-gradient-to-r from-green-500 to-green-600',
                              'hover:from-green-600 hover:to-green-700',
                              'text-white shadow-md hover:shadow-lg',
                              'transform hover:scale-[1.02]'
                            )}
                            style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}
                          >
                            {isPurchasing ? (
                              <div className="flex items-center gap-2">
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                <span>Processing...</span>
                              </div>
                            ) : (
                              <div className="flex items-center justify-center gap-2">
                                <ShoppingBag className="w-5 h-5" />
                                <span>Get Bundle - ₹{offer.comboPrice}</span>
                              </div>
                            )}
                          </Button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

            {/* Empty State */}
            {filteredItems.length === 0 && filteredDigitalProducts.length === 0 && filteredComboOffers.length === 0 && filteredPhysicalProducts.length === 0 && filteredIcuProducts.length === 0 && (
              <div className="text-center py-20 bg-white rounded-3xl shadow-sm">
                <img 
                  src="/images/mascots/heart_mascot_thinking.png"
                  alt="Heart thinking"
                  className="w-32 h-32 mx-auto mb-4 opacity-75"
                />
                <p className="text-gray-500 text-lg font-semibold" style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}>
                  No items in this category
                </p>
                <p className="text-gray-400 text-sm mt-1">
                  Check back soon for new products!
                </p>
              </div>
            )}
      </div>

      {/* Product Confirmation Popup */}
      <ProductConfirmationPopup
        isOpen={showConfirmation}
        onClose={() => {
          setShowConfirmation(false);
          setPurchasedItems([]);
          setPendingDownloadUrl(null);
          // Close shop modal after confirmation
          setTimeout(() => onClose(), 300);
        }}
        items={purchasedItems}
        onDownload={async () => {
          // Handle digital product download
          const digitalItem = purchasedItems.find(i => i.type === 'digital');
          if (digitalItem && pendingDownloadUrl) {
            try {
              const fileName = digitalItem.name.replace(/[^a-zA-Z0-9\s-]/g, '').replace(/\s+/g, '-') + '.pdf';
              
              if (Capacitor.isNativePlatform()) {
                // Android: Download using Capacitor
                try {
                  // Fetch file as ArrayBuffer first
                  const response = await CapacitorHttp.get({
                    url: pendingDownloadUrl,
                    responseType: 'arraybuffer'
                  });
                  
                  // Convert ArrayBuffer to base64
                  const uint8Array = new Uint8Array(response.data);
                  let binary = '';
                  for (let i = 0; i < uint8Array.byteLength; i++) {
                    binary += String.fromCharCode(uint8Array[i]);
                  }
                  const base64Data = btoa(binary);
                  
                  // Save to Documents directory
                  await Filesystem.writeFile({
                    path: fileName,
                    data: base64Data,
                    directory: Directory.Documents
                  });
                  
                  toast({
                    title: '📥 Downloaded!',
                    description: `${digitalItem.name} saved to Documents folder`,
                    variant: 'default'
                  });
                } catch (error) {
                  console.error('Capacitor download failed:', error);
                  throw error;
                }
              } else {
                // Web: Traditional download
                // Try to find in downloadableFiles first
                const downloadableFile = Object.keys(downloadableFiles).find(
                  key => downloadableFiles[key].fileUrl === pendingDownloadUrl
                );
                
                if (downloadableFile) {
                  await DownloadService.downloadFile(downloadableFile);
                } else {
                  // Fallback: direct download
                  const link = document.createElement('a');
                  link.href = pendingDownloadUrl;
                  link.download = fileName;
                  link.style.display = 'none';
                  document.body.appendChild(link);
                  link.click();
                  setTimeout(() => {
                    document.body.removeChild(link);
                  }, 100);
                }
              }
              
              // Track download
              if (userId) {
                try {
                  const { downloadTrackingService } = await import('@/services/downloadTrackingService');
                  await downloadTrackingService.trackDigitalProduct(
                    userId,
                    digitalItem.name,
                    digitalItem.name,
                    pendingDownloadUrl,
                    undefined
                  );
                  
                  // Add to My Downloads folder for easy access
                  addToDownloadHistory({
                    // DownloadItem requires: id, name, fileSize, description, category, downloadUrl, type, purchaseDate, price, currency
                    id: `digital_${digitalItem.name.replace(/[^a-zA-Z0-9]/g, '')}_${Date.now()}`,
                    name: digitalItem.name,
                    fileSize: '15-45 MB', // Typical size range
                    description: 'Digital Product',
                    category: 'Digital Products',
                    downloadUrl: pendingDownloadUrl,
                    type: 'digital',
                    purchaseDate: new Date().toISOString(),
                    price: 0,
                    currency: 'gems'
                  });
                } catch (error) {
                  console.error('Failed to track download:', error);
                }
              }

              toast({
                title: '📥 Download Complete!',
                description: `${digitalItem.name} saved to Documents & Downloads folder`,
                variant: 'default'
              });
            } catch (error) {
              console.error('Download failed:', error);
              toast({
                title: 'Download Failed',
                description: 'Please try again from your Downloads section.',
                variant: 'destructive'
              });
            }
          }
        }}
      />

      {/* Floating Featured Offer Banner */}
      <AnimatePresence>
        {showFeaturedBanner && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed bottom-4 left-4 right-4 z-60 max-h-[10vh] overflow-hidden"
          >
            <div className="relative bg-gradient-to-r from-purple-600 via-pink-600 to-red-500 rounded-2xl p-3 sm:p-4 shadow-2xl border border-white/20 backdrop-blur-lg">
              {/* Close Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowFeaturedBanner(false)}
                className="absolute top-1 right-1 sm:top-2 sm:right-2 text-white hover:bg-white/20 rounded-full w-6 h-6 p-0 z-10"
              >
                <X className="w-3 h-3" />
              </Button>
              
              {/* Banner Content */}
              <div className="flex items-center gap-2 sm:gap-3 pr-7 sm:pr-8">
                {/* Bestseller Badge */}
                <div className="flex-shrink-0">
                  <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full flex items-center gap-1">
                    <Crown className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                    <span className="hidden sm:inline">BESTSELLER</span>
                    <span className="sm:hidden">TOP</span>
                  </div>
                </div>
                
                {/* Offer Content */}
                <div className="flex-1 min-w-0">
                  <h4 className="text-white font-bold text-xs sm:text-sm leading-tight mb-0.5 sm:mb-1"
                      style={{ fontFamily: 'ui-rounded, system-ui, sans-serif' }}>
                    💎 5 Hearts + 1000 Gems Bundle
                  </h4>
                  <p className="text-white/90 text-xs truncate">
                    <span className="hidden sm:inline">Save 60% • Most Popular Choice</span>
                    <span className="sm:hidden">Save 60% • Popular</span>
                  </p>
                </div>
                
                {/* CTA Button */}
                <Button
                  size="sm"
                  className="bg-white text-purple-600 hover:bg-gray-100 font-bold text-xs px-2 sm:px-3 py-1 h-auto rounded-full flex-shrink-0"
                  onClick={() => {
                    setSelectedTab('hearts');
                    setShowFeaturedBanner(false);
                  }}
                >
                  <span className="hidden sm:inline">Get Deal</span>
                  <span className="sm:hidden">Get</span>
                </Button>
              </div>
              
              {/* Sparkle Effects */}
              <div className="absolute top-1 right-8 w-1 h-1 bg-white rounded-full animate-pulse" />
              <div className="absolute bottom-2 right-12 w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
              <div className="absolute top-3 right-16 w-0.5 h-0.5 bg-white/70 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Currency Warning Popup */}
      <CurrencyWarningPopup
        isOpen={showCurrencyWarning}
        onClose={() => setShowCurrencyWarning(false)}
        currencyType={currencyRequired.type}
        required={currencyRequired.amount}
        current={currencyRequired.current}
        context={
          currencyRequired.type === 'pulsepoints' 
            ? 'Digital products require PulsePoints to purchase'
            : currencyRequired.type === 'gems'
            ? 'This item requires gems to purchase'
            : 'This item requires hearts to purchase'
        }
        onNavigateToShop={() => {
          setShowCurrencyWarning(false);
          // Already in shop, switch to appropriate tab
          if (currencyRequired.type === 'gems') {
            setSelectedTab('gems');
          } else if (currencyRequired.type === 'pulsepoints') {
            setSelectedTab('pulsepoints');
          } else {
            setSelectedTab('hearts');
          }
        }}
        onNavigateToDailyTasks={() => {
          setShowCurrencyWarning(false);
          onClose();
          window.location.hash = '#daily-tasks';
        }}
      />
    </div>
  );
};
