export type AvailabilityStatus = 'in_stock' | 'low_stock' | 'out_of_stock' | 'coming_soon';
export type EnquiryStatus = 'new' | 'reviewed' | 'responded' | 'archived';
export type GallerySection = 'shop' | 'products' | 'activities' | 'new_arrivals' | 'promotions';

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  categoryName: string;
  priceNaira: number;
  showPrice: boolean;
  imageUrl?: string;
  altText?: string;
  variations?: string[];
  availability: AvailabilityStatus;
  isFeatured: boolean;
  isLatest: boolean;
  isSpecialOffer: boolean;
  offerLabel?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl?: string;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl?: string;
  ctaLabel: string;
  ctaTarget: string;
  isActive: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Enquiry {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Testimonial {
  id: string;
  customerName: string;
  location?: string;
  quote: string;
  permissionGranted: boolean;
  isPublished: boolean;
  isPlaceholder: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption?: string;
  section: GallerySection;
  imageUrl: string;
  altText?: string;
  isPlaceholder: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BusinessSettings {
  businessName: string;
  tagline: string;
  category: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  websiteUrl: string;
  operatingHours: string;
  aboutIntro: string;
  mission: string;
  vision: string;
  coreValues: string;
  qualityCommitment: string;
  servicePhilosophy: string;
  mapQuery: string;
  facebookUrl: string;
  instagramUrl: string;
  twitterUrl: string;
  whatsappOrderTemplate: string;
  updatedAt?: unknown;
}

export type PageRoute =
  | 'home'
  | 'about'
  | 'products'
  | 'product'
  | 'whatsapp-order'
  | 'contact'
  | 'gallery'
  | 'testimonials'
  | 'faq'
  | 'admin';

export const LIMITS = {
  NAME_MAX: 140,
  SLUG_MAX: 160,
  DESCRIPTION_MAX: 2000,
  CATEGORY_NAME_MAX: 80,
  CATEGORY_DESC_MAX: 400,
  URL_MAX: 1000,
  ALT_MAX: 160,
  OFFER_LABEL_MAX: 80,
  VARIATIONS_MAX: 10,
  VARIATION_ITEM_MAX: 60,
  BANNER_TITLE_MAX: 120,
  BANNER_SUBTITLE_MAX: 320,
  CTA_LABEL_MAX: 60,
  CTA_TARGET_MAX: 200,
  ENQUIRY_NAME_MAX: 120,
  ENQUIRY_PHONE_MAX: 30,
  ENQUIRY_EMAIL_MAX: 160,
  ENQUIRY_SUBJECT_MAX: 160,
  ENQUIRY_MESSAGE_MAX: 2000,
  TESTIMONIAL_NAME_MAX: 100,
  TESTIMONIAL_LOCATION_MAX: 100,
  TESTIMONIAL_QUOTE_MAX: 800,
  FAQ_QUESTION_MAX: 240,
  FAQ_ANSWER_MAX: 1500,
  GALLERY_TITLE_MAX: 120,
  GALLERY_CAPTION_MAX: 300,
} as const;

export const AVAILABILITY_LABELS: Record<AvailabilityStatus, string> = {
  in_stock: 'In Stock',
  low_stock: 'Limited Availability',
  out_of_stock: 'Currently Unavailable',
  coming_soon: 'Coming Soon',
};

export const GALLERY_SECTION_LABELS: Record<GallerySection, string> = {
  shop: 'Shop Interior & Exterior',
  products: 'Product Displays',
  activities: 'Business Activities',
  new_arrivals: 'New Arrivals',
  promotions: 'Promotions & Offers',
};

export const SLUG_PATTERN = /^[a-z0-9-]+$/;
export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
