import { BookOpen, Brain, FileText, Activity, Zap, Navigation, BookMarked, HelpCircle } from 'lucide-react';

export interface StoreProduct {
  id: string;
  name: string;
  description: string;
  type: 'digital' | 'physical';
  category: 'educational' | 'merchandise';
  currency: 'xp' | 'gems' | 'pulsepoints';
  cost: number;
  icon: any;
  image: string;
  comingSoon?: boolean;
  downloadUrl?: string;
  fileSize?: string;
  fileFormat?: string;
  popular?: boolean;
  bestValue?: boolean;
  emailOption?: boolean; // Whether to offer email delivery
}

export const DIGITAL_PRODUCTS: StoreProduct[] = [
  {
    id: 'flashcards_pro',
    name: 'ECG Flashcards Pro Pack',
    description: '150+ high-quality flashcards covering all major ECG patterns',
    type: 'digital',
    category: 'educational',
    currency: 'pulsepoints',
    cost: 1,
    icon: BookOpen,
    image: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/products%2Fflashcards_pro.jpg?alt=media&token=ecg-flashcards',
    fileFormat: 'PDF',
    fileSize: '25 MB',
    popular: true,
    emailOption: true,
    downloadUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/digital-products%2Fpdf%2Fecg-flashcards-pro-pack.pdf?alt=media'
  },
  {
    id: 'bls_acls_bundle',
    name: 'BLS & ACLS Algorithms Bundle',
    description: 'Complete set of emergency algorithms with visual guides',
    type: 'digital',
    category: 'educational',
    currency: 'pulsepoints',
    cost: 1,
    icon: Activity,
    image: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/products%2Fbls_acls_bundle.jpg?alt=media&token=bls-acls',
    fileFormat: 'PDF',
    fileSize: '18 MB',
    bestValue: true,
    emailOption: true,
    downloadUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/digital-products%2Fpdf%2Fbls-acls-algorithms-bundle.pdf?alt=media'
  },
  {
    id: 'pocket_book',
    name: 'ECG Pocket Reference Book',
    description: 'Comprehensive 200+ page guide for ECG interpretation',
    type: 'digital',
    category: 'educational',
    currency: 'pulsepoints',
    cost: 1,
    icon: BookMarked,
    image: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/products%2Fpocket_book.jpg?alt=media&token=pocket-book',
    fileFormat: 'PDF',
    fileSize: '45 MB',
    bestValue: true,
    emailOption: true,
    downloadUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/digital-products%2Fpdf%2Fecg-pocket-reference-book.pdf?alt=media'
  },
  {
    id: 'case_scenarios',
    name: 'Clinical Case Scenarios Pack',
    description: '50 real-world cases with detailed ECG analysis',
    type: 'digital',
    category: 'educational',
    currency: 'pulsepoints',
    cost: 1,
    icon: FileText,
    image: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/products%2Fcase_scenarios.jpg?alt=media&token=case-scenarios',
    fileFormat: 'PDF',
    fileSize: '30 MB',
    emailOption: true,
    downloadUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/digital-products%2Fpdf%2Fclinical-case-scenarios-pack.pdf?alt=media'
  },
  {
    id: 'microlearning_pack',
    name: 'Microlearning Study Pack',
    description: 'Comprehensive PDF guide with bite-sized learning modules',
    type: 'digital',
    category: 'educational',
    currency: 'pulsepoints',
    cost: 1,
    icon: Zap,
    image: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/products%2Fmicrolearning_pack.jpg?alt=media&token=microlearning',
    fileFormat: 'PDF',
    fileSize: '15 MB',
    popular: true,
    emailOption: true,
    downloadUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/digital-products%2Fpdf%2Fmicrolearning_pack.pdf?alt=media'
  },
  {
    id: 'axis_guide',
    name: 'ECG Axis Determination Guide',
    description: 'Master axis interpretation with visual step-by-step guide',
    type: 'digital',
    category: 'educational',
    currency: 'pulsepoints',
    cost: 1,
    icon: Navigation,
    image: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/products%2Faxis_guide.jpg?alt=media&token=axis-guide',
    fileFormat: 'PDF',
    fileSize: '12 MB',
    emailOption: true,
    downloadUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/digital-products%2Fpdf%2Fecg-axis-determination-guide.pdf?alt=media'
  },
  {
    id: 'journal_pages',
    name: 'Medical Journal Template Pages',
    description: 'Professional templates for documenting ECG cases',
    type: 'digital',
    category: 'educational',
    currency: 'pulsepoints',
    cost: 1,
    icon: BookOpen,
    image: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/products%2Fjournal_pages.jpg?alt=media&token=journal-pages',
    fileFormat: 'PDF',
    fileSize: '8 MB',
    emailOption: true,
    downloadUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/digital-products%2Fpdf%2Fmedical-journal-template-pages.pdf?alt=media'
  },
  {
    id: 'bonus_quiz',
    name: 'Weekly Bonus Quiz Pack',
    description: 'Extra practice questions updated weekly',
    type: 'digital',
    category: 'educational',
    currency: 'pulsepoints',
    cost: 1,
    icon: HelpCircle,
    image: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/products%2Fbonus_quiz.jpg?alt=media&token=bonus-quiz',
    fileFormat: 'PDF',
    fileSize: '5 MB',
    popular: true,
    emailOption: true,
    downloadUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/digital-products%2Fpdf%2Fweekly-bonus-quiz-pack.pdf?alt=media'
  }
];

export const PHYSICAL_PRODUCTS: StoreProduct[] = [
  {
    id: 'scrub_top',
    name: 'E-Pulsepoints Scrub Top',
    description: 'Premium medical scrub with ECG pattern design',
    type: 'physical',
    category: 'merchandise',
    currency: 'gems',
    cost: 500,
    icon: Activity,
    image: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/products%2Fscrub_top.jpg?alt=media&token=scrub-top',
    comingSoon: true
  },
  {
    id: 'stethoscope_case',
    name: 'Custom Stethoscope Case',
    description: 'Protective case with E-Pulsepoints branding',
    type: 'physical',
    category: 'merchandise',
    currency: 'gems',
    cost: 300,
    icon: Activity,
    image: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/products%2Fstethoscope_case.jpg?alt=media&token=stethoscope-case',
    comingSoon: true
  },
  {
    id: 'poster_set',
    name: 'ECG Reference Posters Set',
    description: 'Set of 5 high-quality printed posters (A2 size)',
    type: 'physical',
    category: 'merchandise',
    currency: 'gems',
    cost: 400,
    icon: FileText,
    image: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/products%2Fposter_set.jpg?alt=media&token=poster-set',
    comingSoon: true
  },
  {
    id: 'badge_sticker_pack',
    name: 'Medical Achievement Badges',
    description: 'Collectible enamel pins for medical professionals',
    type: 'physical',
    category: 'merchandise',
    currency: 'gems',
    cost: 350,
    icon: Activity,
    image: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/products%2Fbadge_sticker_pack.jpg?alt=media&token=badge-pack',
    comingSoon: true
  },
  {
    id: 'study_kit',
    name: 'Complete ECG Study Kit',
    description: 'Flashcards, ruler, pen, and reference cards',
    type: 'physical',
    category: 'merchandise',
    currency: 'gems',
    cost: 700,
    icon: BookOpen,
    image: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/products%2Fstudy_kit.jpg?alt=media&token=study-kit',
    comingSoon: true
  },
  {
    id: 'water_bottle',
    name: 'E-Pulsepoints Water Bottle',
    description: 'Insulated bottle with heartbeat rhythm design',
    type: 'physical',
    category: 'merchandise',
    currency: 'gems',
    cost: 350,
    icon: Activity,
    image: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/products%2Fwater_bottle.jpg?alt=media&token=water-bottle',
    comingSoon: true
  }
];

export const ALL_STORE_PRODUCTS = [...DIGITAL_PRODUCTS, ...PHYSICAL_PRODUCTS];
