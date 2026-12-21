import type {
  BusinessSettings,
  Category,
  FaqItem,
  GalleryItem,
  Testimonial,
  Banner,
} from '../types.ts';

export const STUDIO_ASSETS = {
  heroComplex: '/src/assets/images/hero_shopping_complex_1797850614969.jpg',
  storeInterior: '/src/assets/images/store_interior_aisles_1797850614577.jpg',
  household: '/src/assets/images/category_household_essentials_1797850614430.jpg',
  fashion: '/src/assets/images/category_fashion_textiles_1797850615298.jpg',
  electronics: '/src/assets/images/category_electronics_appliances_1797850615352.jpg',
  galleryDisplay: '/src/assets/images/gallery_merchandise_display_1797850615520.jpg',
} as const;

export const STUDIO_ASSET_OPTIONS = [
  { label: 'Shopping Complex Exterior', url: STUDIO_ASSETS.heroComplex },
  { label: 'Store Interior Aisles', url: STUDIO_ASSETS.storeInterior },
  { label: 'Household Essentials Display', url: STUDIO_ASSETS.household },
  { label: 'Fashion & Textiles Display', url: STUDIO_ASSETS.fashion },
  { label: 'Electronics & Appliances Display', url: STUDIO_ASSETS.electronics },
  { label: 'Curated Merchandise Bags', url: STUDIO_ASSETS.galleryDisplay },
];

export const DEFAULT_BUSINESS_SETTINGS: BusinessSettings = {
  businessName: 'Ahlul Bait Shopping Complex',
  tagline: 'Quality Products, Affordable Prices, Trusted Shopping.',
  category: 'Retail and General Merchandise',
  address: 'Bamaina Town, Birnin Kudu L.G.A, Jigawa State, Nigeria.',
  phone: '09043112429',
  whatsapp: '+2348065494739',
  email: 'bamainahassan@gmail.com',
  websiteUrl: 'https://www.ahlulbaitshoppingcomplex.com',
  operatingHours:
    'Operating hours will be updated by management. Please call 09043112429 or send a WhatsApp message before visiting.',
  aboutIntro:
    'Ahlul Bait Shopping Complex is a retail and general merchandise destination located in Bamaina Town, Birnin Kudu L.G.A, Jigawa State, Nigeria. We serve households, individuals, and local shoppers with dependable everyday products and courteous personal service.',
  mission:
    'To provide our community in Bamaina and surrounding areas with quality general merchandise at fair, transparent prices while delivering respectful and convenient shopping support.',
  vision:
    'To grow as a trusted, well-organised shopping complex in Jigawa State known for honest pricing, product reliability, and welcoming customer care.',
  coreValues:
    'Integrity in every transaction · Fair and affordable pricing · Respectful customer service · Reliable everyday quality · Accountability to our community.',
  qualityCommitment:
    'We carefully source merchandise suitable for everyday household and personal needs. Customers can always inspect items in-store or confirm specifications and availability directly with our team before completing an order.',
  servicePhilosophy:
    'Every customer deserves prompt answers and honest guidance. Through our dedicated WhatsApp ordering desk and direct telephone line, we make it simple to check stock, confirm pricing, and arrange convenient collection or delivery enquiries.',
  mapQuery: 'Bamaina, Birnin Kudu, Jigawa State, Nigeria',
  facebookUrl: '',
  instagramUrl: '',
  twitterUrl: '',
  whatsappOrderTemplate:
    'Hello Ahlul Bait Shopping Complex. I would like to order [Product Name]. Quantity: [Quantity]. Price: [Price]. Variation: [Variation]. Link: [Product Link]. Please confirm availability and delivery or collection arrangements.',
};

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'cat-household',
    name: 'Household Essentials',
    slug: 'household-essentials',
    description: 'Editable placeholder department for kitchenware, storage, and daily home goods.',
    imageUrl: STUDIO_ASSETS.household,
    sortOrder: 1,
  },
  {
    id: 'cat-fashion',
    name: 'Fashion & Textiles',
    slug: 'fashion-textiles',
    description: 'Editable placeholder department for fabrics, everyday clothing, and accessories.',
    imageUrl: STUDIO_ASSETS.fashion,
    sortOrder: 2,
  },
  {
    id: 'cat-electronics',
    name: 'Home Appliances & Electronics',
    slug: 'home-appliances-electronics',
    description: 'Editable placeholder department for compact appliances, lighting, and daily electronics.',
    imageUrl: STUDIO_ASSETS.electronics,
    sortOrder: 3,
  },
];

export const DEFAULT_BANNERS: Banner[] = [
  {
    id: 'banner-welcome',
    title: 'Welcome to Ahlul Bait Shopping Complex',
    subtitle:
      'Your trusted destination for quality general merchandise at affordable prices. We are committed to providing customers with convenient shopping and excellent service.',
    imageUrl: STUDIO_ASSETS.heroComplex,
    ctaLabel: 'Explore Our Products',
    ctaTarget: '#products',
    isActive: true,
    sortOrder: 1,
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq-order',
    question: 'How can I order products?',
    answer:
      'Browse our product catalogue, open any product detail page, choose your quantity and available variation, then click "Order on WhatsApp". You can review the pre-filled message before sending it directly to +2348065494739 to confirm your order with our team.',
    sortOrder: 1,
    isPublished: true,
  },
  {
    id: 'faq-location',
    question: 'Where is the shopping complex located?',
    answer:
      'Ahlul Bait Shopping Complex is located in Bamaina Town, Birnin Kudu L.G.A, Jigawa State, Nigeria. You can view the area map and get directions on our Contact Us page.',
    sortOrder: 2,
    isPublished: true,
  },
  {
    id: 'faq-contact',
    question: 'How can I contact the business?',
    answer:
      'You can call us on 09043112429, chat on WhatsApp at +2348065494739, email bamainahassan@gmail.com, or submit an enquiry through our Contact Us form.',
    sortOrder: 3,
    isPublished: true,
  },
  {
    id: 'faq-availability',
    question: 'How do I confirm product availability?',
    answer:
      'Availability indicators shown on product listings are updated by management. Because inventory changes regularly in-store, please send a quick WhatsApp message or call us to confirm live stock before making payment or visiting.',
    sortOrder: 4,
    isPublished: true,
  },
  {
    id: 'faq-payment',
    question: 'What payment methods are accepted?',
    answer:
      'Online payments are not processed on this website. Accepted in-store and transfer payment options are confirmed directly by our team when your order is verified via WhatsApp or at the counter.',
    sortOrder: 5,
    isPublished: true,
  },
  {
    id: 'faq-collection',
    question: 'Is product collection available?',
    answer:
      'Yes, customers can enquire about in-store collection at our Bamaina Town location after confirming product availability and operating hours via phone or WhatsApp.',
    sortOrder: 6,
    isPublished: true,
  },
  {
    id: 'faq-delivery',
    question: 'How can I enquire about delivery?',
    answer:
      'Send your product selection and destination details to our WhatsApp desk (+2348065494739) or use the Contact Us enquiry form. Our team will confirm whether delivery is available to your area and advise on any applicable arrangements.',
    sortOrder: 7,
    isPublished: true,
  },
];

export const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: 'testimonial-placeholder-1',
    customerName: 'Verified Customer Review Pending',
    location: 'Bamaina Town / Birnin Kudu',
    quote:
      'This space is reserved for genuine feedback from customers of Ahlul Bait Shopping Complex once permission to publish has been granted.',
    permissionGranted: false,
    isPublished: true,
    isPlaceholder: true,
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'gallery-exterior',
    title: 'Shopping Complex Concept Visual',
    caption: 'Placeholder image ready to be replaced with an official exterior photograph of the complex.',
    section: 'shop',
    imageUrl: STUDIO_ASSETS.heroComplex,
    altText: 'Modern retail shopping complex exterior visual placeholder',
    isPlaceholder: true,
    sortOrder: 1,
  },
  {
    id: 'gallery-interior',
    title: 'Retail Floor & Aisles Visual',
    caption: 'Placeholder image ready to be replaced with real photographs of the store aisles and counters.',
    section: 'shop',
    imageUrl: STUDIO_ASSETS.storeInterior,
    altText: 'Clean general merchandise store interior placeholder',
    isPlaceholder: true,
    sortOrder: 2,
  },
  {
    id: 'gallery-household',
    title: 'Household Merchandise Display',
    caption: 'Sample display image for household essentials. Replace with actual product photography in Admin.',
    section: 'products',
    imageUrl: STUDIO_ASSETS.household,
    altText: 'Household essentials display placeholder',
    isPlaceholder: true,
    sortOrder: 3,
  },
  {
    id: 'gallery-fashion',
    title: 'Textiles & Apparel Display',
    caption: 'Sample display image for clothing and fabric collections.',
    section: 'new_arrivals',
    imageUrl: STUDIO_ASSETS.fashion,
    altText: 'Folded textiles and shirts retail display placeholder',
    isPlaceholder: true,
    sortOrder: 4,
  },
  {
    id: 'gallery-electronics',
    title: 'Appliances & Home Electronics',
    caption: 'Sample display image for everyday home appliances and electronics.',
    section: 'products',
    imageUrl: STUDIO_ASSETS.electronics,
    altText: 'Small home appliances studio display placeholder',
    isPlaceholder: true,
    sortOrder: 5,
  },
  {
    id: 'gallery-bags',
    title: 'Seasonal Displays & Packaging',
    caption: 'Placeholder visual reserved for promotions, new arrivals, and store activities.',
    section: 'promotions',
    imageUrl: STUDIO_ASSETS.galleryDisplay,
    altText: 'Curated navy and white shopping bags display placeholder',
    isPlaceholder: true,
    sortOrder: 6,
  },
];

export function formatNaira(amount: number, showPrice = true): string {
  if (!showPrice || amount <= 0) return 'Price on enquiry';
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
}

export function safeExternalUrl(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/src/assets/images/') ||
    trimmed.startsWith('/assets/')
  ) {
    return trimmed;
  }
  return '';
}

export function cleanPhoneDigits(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

export function buildWhatsAppMessage(params: {
  template?: string;
  businessName: string;
  productName?: string;
  priceText?: string;
  quantity?: number;
  variation?: string;
  productLink?: string;
  customNote?: string;
}): string {
  const {
    template,
    businessName,
    productName,
    priceText,
    quantity = 1,
    variation,
    productLink,
    customNote,
  } = params;

  if (!productName) {
    return (
      customNote?.trim() ||
      `Hello ${businessName}. I would like to enquire about product availability and pricing.`
    );
  }

  let message =
    template && template.includes('[Product Name]')
      ? template
          .replaceAll('[Product Name]', productName)
          .replaceAll('[Quantity]', String(quantity))
          .replaceAll('[Price]', priceText || 'To be confirmed')
          .replaceAll('[Variation]', variation || 'Standard')
          .replaceAll('[Product Link]', productLink || '')
      : `Hello ${businessName}. I would like to order ${productName}. Quantity: ${quantity}. Please confirm availability and delivery or collection arrangements.`;

  if (customNote?.trim()) {
    message = `${message}\nNote: ${customNote.trim()}`;
  }
  return message.trim();
}

export function buildWhatsAppUrl(whatsappNumber: string, message?: string): string {
  const digits = cleanPhoneDigits(whatsappNumber) || '2348065494739';
  const base = `https://wa.me/${digits}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}
