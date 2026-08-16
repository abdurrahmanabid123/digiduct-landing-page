export interface PackageItem {
  id: string;
  title: string;
  count: string;
  description: string;
  iconName: string;
}

export interface InsideCategory {
  id: string;
  iconName: string;
  title: string;
  description: string;
  itemsList: string[]; // List of specific items inside
}

export interface ScreenshotItem {
  id: string;
  title: string;
  imageUrl: string;
}

export interface ReviewItem {
  id: string;
  name: string;
  role: string;
  avatarUrl: string;
  comment: string;
  rating: number; // 1 to 5
  date: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface BenefitItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
}

export interface SectionVisibility {
  hero?: boolean;
  demo?: boolean;
  packageOverview?: boolean;
  whatsInside?: boolean;
  productPreview?: boolean;
  whyChoose?: boolean;
  customerReviews?: boolean;
  faq?: boolean;
  order?: boolean;
  stickyBottomBar?: boolean;
}

export interface LandingConfig {
  // Section Visibility Toggles
  sectionVisibility?: SectionVisibility;

  // Brand & Header
  logoText: string;
  logoSubtext: string;
  logoImageUrl?: string;
  headerNoticeText?: string;
  logoTextSize?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl';
  logoTextWeight?: 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold' | 'black';
  logoSubtextSize?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl';
  logoSubtextWeight?: 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold' | 'black';
  headerNoticeSize?: 'xs' | 'sm' | 'base' | 'lg';
  headerNoticeWeight?: 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold' | 'black';
  contactButtonText: string;
  contactWhatsAppNumber: string;

  // Hero Section
  heroBadge: string;
  heroTitle: string;
  heroHighlightText?: string;
  heroSubTitle: string;
  currentPrice: number;
  regularPrice: number;
  currencySymbol: string;
  bannerImageUrl: string;
  heroCtaText: string;
  offerEndsInHours: number;

  // Demo Section
  demoTitle: string;
  demoSubtitle: string;
  googleDriveLink: string;
  youtubeEmbedUrl: string; // e.g. "https://www.youtube.com/embed/dQw4w9WgXcQ" or video ID

  // Package Overview Section
  packageSectionTitle: string;
  packageSectionSubtitle: string;
  packages: PackageItem[];

  // What's Inside Section
  insideSectionTitle: string;
  insideSectionSubtitle: string;
  categories: InsideCategory[];

  // Screenshots
  previewSectionTitle: string;
  screenshots: ScreenshotItem[];

  // Benefits
  whyChooseSectionTitle: string;
  benefits: BenefitItem[];

  // Customer Reviews
  reviewsSectionTitle: string;
  reviews: ReviewItem[];

  // FAQs
  faqSectionTitle: string;
  faqs: FAQItem[];

  // Payment Numbers
  bkashNumber: string;
  nagadNumber: string;
  rocketNumber: string;

  // WhatsApp Config
  orderWhatsAppNumber: string;

  // Delivery Access Details & Custom WhatsApp Message Templates
  deliveryAccessLink?: string;
  deliveryAccessPassword?: string;
  deliverySecurityCode?: string;
  whatsappConfirmationTemplate?: string;
  whatsappDeliveryTemplate?: string;

  // Footer Text
  footerCopyright: string;
  facebookUrl: string;
  privacyPolicyText: string;
  refundPolicyText: string;

  // Admin Credentials
  adminUsername?: string;
  adminPassword?: string;
}

export interface OrderFormData {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerAddress: string;
  notes: string;
  paymentMethod: 'bkash' | 'nagad' | 'rocket';
  senderPhone: string;
  transactionId: string;
}

export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';

export interface OrderRecord {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerAddress: string;
  notes?: string;
  paymentMethod: 'bkash' | 'nagad' | 'rocket' | string;
  senderPhone: string;
  transactionId: string;
  amount: number;
  productName: string;
  status: OrderStatus;
  createdAt: string;
  securityCode?: string;
  timestamp?: number;
}

export interface SecurityCodeRecord {
  id: string;
  orderId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  securityCode: string;
  productName?: string;
  status: string;
  createdAt: string;
  accessSent?: boolean;
  accessSentAt?: string;
  timestamp?: number;
}
