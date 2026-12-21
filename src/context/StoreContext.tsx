import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  PRIMARY_ADMIN_EMAIL,
  testConnection,
} from '../lib/firebase.ts';
import type {
  Banner,
  BusinessSettings,
  Category,
  FaqItem,
  GalleryItem,
  PageRoute,
  Product,
  Testimonial,
} from '../types.ts';
import {
  DEFAULT_BANNERS,
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_CATEGORIES,
  DEFAULT_FAQS,
  DEFAULT_GALLERY,
  DEFAULT_TESTIMONIALS,
} from '../data/defaults.ts';

export interface WhatsAppOrderDraft {
  productName?: string;
  priceText?: string;
  quantity?: number;
  variation?: string;
  productLink?: string;
  imageUrl?: string;
}

interface StoreContextValue {
  route: PageRoute;
  productIdParam: string | null;
  categoryFilterParam: string | null;
  navigate: (route: PageRoute, opts?: { productId?: string; categoryId?: string }) => void;

  user: User | null;
  authReady: boolean;
  isAdmin: boolean;

  loading: boolean;
  dataError: string | null;

  settings: BusinessSettings;
  categories: Category[];
  products: Product[];
  banners: Banner[];
  faqs: FaqItem[];
  testimonials: Testimonial[];
  gallery: GalleryItem[];

  hasCustomSettings: boolean;
  hasCustomCategories: boolean;
  hasCustomBanners: boolean;
  hasCustomFaqs: boolean;
  hasCustomTestimonials: boolean;
  hasCustomGallery: boolean;

  refreshPublicData: () => Promise<void>;

  whatsappDraft: WhatsAppOrderDraft | null;
  openWhatsAppOrder: (draft?: WhatsAppOrderDraft) => void;
  closeWhatsAppOrder: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function parseHash(): { route: PageRoute; productId: string | null; categoryId: string | null } {
  const raw = window.location.hash.replace(/^#/, '').trim();
  if (!raw || raw === 'home') {
    return { route: 'home', productId: null, categoryId: null };
  }
  const [pathPart, queryPart] = raw.split('?');
  const params = new URLSearchParams(queryPart || '');
  const categoryId = params.get('category');

  if (pathPart.startsWith('product/')) {
    const id = pathPart.slice('product/'.length).trim();
    return { route: 'product', productId: id || null, categoryId: null };
  }

  const validRoutes: PageRoute[] = [
    'home',
    'about',
    'products',
    'whatsapp-order',
    'contact',
    'gallery',
    'testimonials',
    'faq',
    'admin',
  ];
  if (validRoutes.includes(pathPart as PageRoute)) {
    return { route: pathPart as PageRoute, productId: null, categoryId };
  }
  return { route: 'home', productId: null, categoryId: null };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => parseHash(), []);
  const [route, setRoute] = useState<PageRoute>(initial.route);
  const [productIdParam, setProductIdParam] = useState<string | null>(initial.productId);
  const [categoryFilterParam, setCategoryFilterParam] = useState<string | null>(
    initial.categoryId,
  );

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);

  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_BUSINESS_SETTINGS);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banner[]>(DEFAULT_BANNERS);
  const [faqs, setFaqs] = useState<FaqItem[]>(DEFAULT_FAQS);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(DEFAULT_TESTIMONIALS);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);

  const [hasCustomSettings, setHasCustomSettings] = useState(false);
  const [hasCustomCategories, setHasCustomCategories] = useState(false);
  const [hasCustomBanners, setHasCustomBanners] = useState(false);
  const [hasCustomFaqs, setHasCustomFaqs] = useState(false);
  const [hasCustomTestimonials, setHasCustomTestimonials] = useState(false);
  const [hasCustomGallery, setHasCustomGallery] = useState(false);

  const [whatsappDraft, setWhatsappDraft] = useState<WhatsAppOrderDraft | null>(null);

  useEffect(() => {
    void testConnection();
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash();
      setRoute(parsed.route);
      setProductIdParam(parsed.productId);
      setCategoryFilterParam(parsed.categoryId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser || !nextUser.emailVerified) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      if (nextUser.email === PRIMARY_ADMIN_EMAIL) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdmin(adminDoc.exists());
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  const refreshPublicData = useCallback(async () => {
    setLoading(true);
    setDataError(null);
    try {
      const [
        settingsSnap,
        categoriesSnap,
        productsSnap,
        bannersSnap,
        faqsSnap,
        testimonialsSnap,
        gallerySnap,
      ] = await Promise.allSettled([
        getDoc(doc(db, 'settings', 'business')),
        getDocs(query(collection(db, 'categories'), orderBy('sortOrder', 'asc'), limit(50))),
        getDocs(query(collection(db, 'products'), limit(100))),
        getDocs(query(collection(db, 'banners'), orderBy('sortOrder', 'asc'), limit(10))),
        getDocs(
          query(
            collection(db, 'faqs'),
            where('isPublished', '==', true),
            limit(50),
          ),
        ),
        getDocs(
          query(
            collection(db, 'testimonials'),
            where('isPublished', '==', true),
            limit(30),
          ),
        ),
        getDocs(query(collection(db, 'gallery'), orderBy('sortOrder', 'asc'), limit(60))),
      ]);

      if (settingsSnap.status === 'fulfilled' && settingsSnap.value.exists()) {
        setSettings({
          ...DEFAULT_BUSINESS_SETTINGS,
          ...(settingsSnap.value.data() as Partial<BusinessSettings>),
        });
        setHasCustomSettings(true);
      } else {
        setSettings(DEFAULT_BUSINESS_SETTINGS);
        setHasCustomSettings(false);
      }

      if (categoriesSnap.status === 'fulfilled' && !categoriesSnap.value.empty) {
        setCategories(
          categoriesSnap.value.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Category, 'id'>),
          })),
        );
        setHasCustomCategories(true);
      } else {
        setCategories(DEFAULT_CATEGORIES);
        setHasCustomCategories(false);
      }

      if (productsSnap.status === 'fulfilled') {
        const list = productsSnap.value.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Product, 'id'>),
        }));
        setProducts(list);
      }

      if (bannersSnap.status === 'fulfilled' && !bannersSnap.value.empty) {
        setBanners(
          bannersSnap.value.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Banner, 'id'>),
          })),
        );
        setHasCustomBanners(true);
      } else {
        setBanners(DEFAULT_BANNERS);
        setHasCustomBanners(false);
      }

      if (faqsSnap.status === 'fulfilled' && !faqsSnap.value.empty) {
        const sortedFaqs = faqsSnap.value.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<FaqItem, 'id'>) }))
          .sort((a, b) => a.sortOrder - b.sortOrder);
        setFaqs(sortedFaqs);
        setHasCustomFaqs(true);
      } else {
        setFaqs(DEFAULT_FAQS);
        setHasCustomFaqs(false);
      }

      if (testimonialsSnap.status === 'fulfilled' && !testimonialsSnap.value.empty) {
        setTestimonials(
          testimonialsSnap.value.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Testimonial, 'id'>),
          })),
        );
        setHasCustomTestimonials(true);
      } else {
        setTestimonials(DEFAULT_TESTIMONIALS);
        setHasCustomTestimonials(false);
      }

      if (gallerySnap.status === 'fulfilled' && !gallerySnap.value.empty) {
        setGallery(
          gallerySnap.value.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<GalleryItem, 'id'>),
          })),
        );
        setHasCustomGallery(true);
      } else {
        setGallery(DEFAULT_GALLERY);
        setHasCustomGallery(false);
      }
    } catch (error) {
      console.error('Failed to load storefront data:', error);
      setDataError('Unable to refresh live store data. Showing saved defaults.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  // Keep dynamic <title> updated for SEO per route
  useEffect(() => {
    const titles: Record<PageRoute, string> = {
      home: 'Ahlul Bait Shopping Complex – General Merchandise in Bamaina',
      about: 'About Us – Ahlul Bait Shopping Complex',
      products: 'Our Products – Ahlul Bait Shopping Complex',
      product: 'Product Details – Ahlul Bait Shopping Complex',
      'whatsapp-order': 'Order on WhatsApp – Ahlul Bait Shopping Complex',
      contact: 'Contact Us – Ahlul Bait Shopping Complex',
      gallery: 'Gallery – Ahlul Bait Shopping Complex',
      testimonials: 'Customer Testimonials – Ahlul Bait Shopping Complex',
      faq: 'Frequently Asked Questions – Ahlul Bait Shopping Complex',
      admin: 'Administration – Ahlul Bait Shopping Complex',
    };
    document.title = titles[route];
  }, [route]);

  const navigate = useCallback(
    (nextRoute: PageRoute, opts?: { productId?: string; categoryId?: string }) => {
      let hash = `#${nextRoute}`;
      if (nextRoute === 'product' && opts?.productId) {
        hash = `#product/${encodeURIComponent(opts.productId)}`;
      } else if (nextRoute === 'products' && opts?.categoryId) {
        hash = `#products?category=${encodeURIComponent(opts.categoryId)}`;
      }
      if (window.location.hash !== hash) {
        window.location.hash = hash;
      } else {
        setRoute(nextRoute);
        setProductIdParam(opts?.productId ?? null);
        setCategoryFilterParam(opts?.categoryId ?? null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [],
  );

  const openWhatsAppOrder = useCallback((draft?: WhatsAppOrderDraft) => {
    setWhatsappDraft(draft ?? {});
  }, []);

  const closeWhatsAppOrder = useCallback(() => {
    setWhatsappDraft(null);
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      route,
      productIdParam,
      categoryFilterParam,
      navigate,
      user,
      authReady,
      isAdmin,
      loading,
      dataError,
      settings,
      categories,
      products,
      banners,
      faqs,
      testimonials,
      gallery,
      hasCustomSettings,
      hasCustomCategories,
      hasCustomBanners,
      hasCustomFaqs,
      hasCustomTestimonials,
      hasCustomGallery,
      refreshPublicData,
      whatsappDraft,
      openWhatsAppOrder,
      closeWhatsAppOrder,
    }),
    [
      route,
      productIdParam,
      categoryFilterParam,
      navigate,
      user,
      authReady,
      isAdmin,
      loading,
      dataError,
      settings,
      categories,
      products,
      banners,
      faqs,
      testimonials,
      gallery,
      hasCustomSettings,
      hasCustomCategories,
      hasCustomBanners,
      hasCustomFaqs,
      hasCustomTestimonials,
      hasCustomGallery,
      refreshPublicData,
      whatsappDraft,
      openWhatsAppOrder,
      closeWhatsAppOrder,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider.');
  }
  return ctx;
}
