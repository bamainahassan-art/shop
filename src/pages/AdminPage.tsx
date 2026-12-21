import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  LogIn,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import {
  db,
  handleFirestoreError,
  OperationType,
  PRIMARY_ADMIN_EMAIL,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase.ts';
import { useStore } from '../context/StoreContext.tsx';
import { AdminImagePicker } from '../components/AdminImagePicker.tsx';
import {
  DEFAULT_BANNERS,
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_CATEGORIES,
  DEFAULT_FAQS,
  DEFAULT_GALLERY,
  DEFAULT_TESTIMONIALS,
  formatNaira,
  slugify,
} from '../data/defaults.ts';
import {
  AVAILABILITY_LABELS,
  GALLERY_SECTION_LABELS,
  LIMITS,
  type AvailabilityStatus,
  type Banner,
  type BusinessSettings,
  type Category,
  type Enquiry,
  type EnquiryStatus,
  type FaqItem,
  type GalleryItem,
  type GallerySection,
  type Product,
  type Testimonial,
} from '../types.ts';

type AdminTab =
  | 'products'
  | 'categories'
  | 'banners'
  | 'enquiries'
  | 'testimonials'
  | 'faqs'
  | 'gallery'
  | 'settings';

export function AdminPage() {
  const {
    user,
    authReady,
    isAdmin,
    settings,
    categories,
    products,
    banners,
    faqs,
    testimonials,
    gallery,
    refreshPublicData,
    navigate,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('products');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Admin-only collections
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [allTestimonials, setAllTestimonials] = useState<Testimonial[]>([]);
  const [allFaqs, setAllFaqs] = useState<FaqItem[]>([]);

  // --- Product Form State ---
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pCategoryId, setPCategoryId] = useState('');
  const [pPrice, setPPrice] = useState('0');
  const [pShowPrice, setPShowPrice] = useState(true);
  const [pImageUrl, setPImageUrl] = useState('');
  const [pAltText, setPAltText] = useState('');
  const [pVariations, setPVariations] = useState('');
  const [pAvailability, setPAvailability] = useState<AvailabilityStatus>('in_stock');
  const [pFeatured, setPFeatured] = useState(false);
  const [pLatest, setPLatest] = useState(true);
  const [pOffer, setPOffer] = useState(false);
  const [pOfferLabel, setPOfferLabel] = useState('');

  // --- Category Form State ---
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [cName, setCName] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cImage, setCImage] = useState('');
  const [cOrder, setCOrder] = useState('1');

  // --- Banner Form State ---
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bTitle, setBTitle] = useState('');
  const [bSubtitle, setBSubtitle] = useState('');
  const [bImage, setBImage] = useState('');
  const [bCtaLabel, setBCtaLabel] = useState('Explore Our Products');
  const [bCtaTarget, setBCtaTarget] = useState('#products');
  const [bActive, setBActive] = useState(true);
  const [bOrder, setBOrder] = useState('1');

  // --- Testimonial Form State ---
  const [editingTestId, setEditingTestId] = useState<string | null>(null);
  const [tName, setTName] = useState('');
  const [tLocation, setTLocation] = useState('');
  const [tQuote, setTQuote] = useState('');
  const [tPermission, setTPermission] = useState(false);
  const [tPublished, setTPublished] = useState(true);
  const [tPlaceholder, setTPlaceholder] = useState(false);

  // --- FAQ Form State ---
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [fQuestion, setFQuestion] = useState('');
  const [fAnswer, setFAnswer] = useState('');
  const [fOrder, setFOrder] = useState('1');
  const [fPublished, setFPublished] = useState(true);

  // --- Gallery Form State ---
  const [editingGalId, setEditingGalId] = useState<string | null>(null);
  const [gTitle, setGTitle] = useState('');
  const [gCaption, setGCaption] = useState('');
  const [gSection, setGSection] = useState<GallerySection>('shop');
  const [gImage, setGImage] = useState('');
  const [gPlaceholder, setGPlaceholder] = useState(false);
  const [gOrder, setGOrder] = useState('1');

  // --- Business Settings Form State ---
  const [sForm, setSForm] = useState<BusinessSettings>(settings);

  useEffect(() => {
    setSForm(settings);
  }, [settings]);

  useEffect(() => {
    if (!pCategoryId && categories.length > 0) {
      setPCategoryId(categories[0].id);
    }
  }, [categories, pCategoryId]);

  const loadAdminRecords = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [enqSnap, testSnap, faqSnap] = await Promise.all([
        getDocs(query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'testimonials'), limit(50))),
        getDocs(query(collection(db, 'faqs'), limit(50))),
      ]);
      setEnquiries(enqSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Enquiry, 'id'>) })));
      setAllTestimonials(
        testSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Testimonial, 'id'>) })),
      );
      setAllFaqs(
        faqSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<FaqItem, 'id'>) }))
          .sort((a, b) => a.sortOrder - b.sortOrder),
      );
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.LIST, 'enquiries');
      } catch {
        setNotice({ type: 'err', text: 'Unable to load admin records. Check your permissions.' });
      }
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      void loadAdminRecords();
    }
  }, [isAdmin, loadAdminRecords]);

  const flash = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- One-time Starter Setup (Admin-initiated only) ---
  const handleInitializeStarterContent = async () => {
    setBusy(true);
    try {
      const batch = writeBatch(db);
      const settingsRef = doc(db, 'settings', 'business');
      batch.set(settingsRef, {
        ...DEFAULT_BUSINESS_SETTINGS,
        updatedAt: serverTimestamp(),
      });
      for (const cat of DEFAULT_CATEGORIES) {
        batch.set(doc(db, 'categories', cat.id), {
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          imageUrl: cat.imageUrl || '',
          sortOrder: cat.sortOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const b of DEFAULT_BANNERS) {
        batch.set(doc(db, 'banners', b.id), {
          title: b.title,
          subtitle: b.subtitle,
          imageUrl: b.imageUrl || '',
          ctaLabel: b.ctaLabel,
          ctaTarget: b.ctaTarget,
          isActive: b.isActive,
          sortOrder: b.sortOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const f of DEFAULT_FAQS) {
        batch.set(doc(db, 'faqs', f.id), {
          question: f.question,
          answer: f.answer,
          sortOrder: f.sortOrder,
          isPublished: f.isPublished,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const t of DEFAULT_TESTIMONIALS) {
        batch.set(doc(db, 'testimonials', t.id), {
          customerName: t.customerName,
          location: t.location || '',
          quote: t.quote,
          permissionGranted: t.permissionGranted,
          isPublished: t.isPublished,
          isPlaceholder: t.isPlaceholder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const g of DEFAULT_GALLERY) {
        batch.set(doc(db, 'gallery', g.id), {
          title: g.title,
          caption: g.caption || '',
          section: g.section,
          imageUrl: g.imageUrl,
          altText: g.altText || '',
          isPlaceholder: g.isPlaceholder,
          sortOrder: g.sortOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await Promise.all([refreshPublicData(), loadAdminRecords()]);
      flash('ok', 'Starter categories, banner, FAQs, gallery placeholders, and business profile saved to Firestore.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, 'starter_setup');
      } catch {
        flash('err', 'Failed to initialize starter content.');
      }
    } finally {
      setBusy(false);
    }
  };

  // --- Save Product ---
  const resetProductForm = () => {
    setEditingProductId(null);
    setPName('');
    setPDesc('');
    setPCategoryId(categories[0]?.id || '');
    setPPrice('0');
    setPShowPrice(true);
    setPImageUrl('');
    setPAltText('');
    setPVariations('');
    setPAvailability('in_stock');
    setPFeatured(false);
    setPLatest(true);
    setPOffer(false);
    setPOfferLabel('');
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    const cat = categories.find((c) => c.id === pCategoryId);
    if (!cat) {
      flash('err', 'Please create and select a saved category first (use Categories tab or Initialize Starter Content).');
      return;
    }
    const nameTrim = pName.trim();
    const descTrim = pDesc.trim();
    const priceNum = Number(pPrice);
    if (nameTrim.length < 2 || descTrim.length < 1 || !Number.isFinite(priceNum) || priceNum < 0) {
      flash('err', 'Please enter a valid product name, description, and non-negative Naira price.');
      return;
    }
    const variations = pVariations
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, LIMITS.VARIATIONS_MAX)
      .map((s) => s.slice(0, LIMITS.VARIATION_ITEM_MAX));

    setBusy(true);
    try {
      // Ensure category exists in Firestore before saving product
      const catDocRef = doc(db, 'categories', cat.id);
      const catSnap = await getDoc(catDocRef);
      if (!catSnap.exists()) {
        await setDoc(catDocRef, {
          name: cat.name,
          slug: cat.slug || slugify(cat.name),
          description: cat.description || '',
          imageUrl: cat.imageUrl || '',
          sortOrder: cat.sortOrder ?? 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      const id = editingProductId || `prod-${Date.now()}`;
      const docRef = doc(db, 'products', id);
      const basePayload = {
        name: nameTrim.slice(0, LIMITS.NAME_MAX),
        slug: (slugify(nameTrim) || id).slice(0, LIMITS.SLUG_MAX),
        description: descTrim.slice(0, LIMITS.DESCRIPTION_MAX),
        categoryId: cat.id,
        categoryName: cat.name.slice(0, LIMITS.CATEGORY_NAME_MAX),
        priceNaira: priceNum,
        showPrice: pShowPrice,
        imageUrl: pImageUrl.trim().slice(0, LIMITS.URL_MAX),
        altText: (pAltText.trim() || nameTrim).slice(0, LIMITS.ALT_MAX),
        variations,
        availability: pAvailability,
        isFeatured: pFeatured,
        isLatest: pLatest,
        isSpecialOffer: pOffer,
        offerLabel: pOfferLabel.trim().slice(0, LIMITS.OFFER_LABEL_MAX),
        updatedAt: serverTimestamp(),
        updatedBy: user?.uid || '',
      };

      if (editingProductId) {
        await updateDoc(docRef, basePayload);
        flash('ok', 'Product updated.');
      } else {
        await setDoc(docRef, { ...basePayload, createdAt: serverTimestamp() });
        flash('ok', 'Product added to catalogue.');
      }
      resetProductForm();
      await refreshPublicData();
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, 'products');
      } catch {
        flash('err', 'Could not save product. Make sure the selected category is saved in Firestore first.');
      }
    } finally {
      setBusy(false);
    }
  };

  const editProduct = (p: Product) => {
    setEditingProductId(p.id);
    setPName(p.name);
    setPDesc(p.description);
    setPCategoryId(p.categoryId);
    setPPrice(String(p.priceNaira));
    setPShowPrice(p.showPrice);
    setPImageUrl(p.imageUrl || '');
    setPAltText(p.altText || '');
    setPVariations((p.variations || []).join(', '));
    setPAvailability(p.availability);
    setPFeatured(p.isFeatured);
    setPLatest(p.isLatest);
    setPOffer(p.isSpecialOffer);
    setPOfferLabel(p.offerLabel || '');
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Delete this product permanently?')) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'products', id));
      await refreshPublicData();
      flash('ok', 'Product deleted.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
      } catch {
        flash('err', 'Failed to delete product.');
      }
    } finally {
      setBusy(false);
    }
  };

  // --- Save Category ---
  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault();
    const nameTrim = cName.trim();
    if (nameTrim.length < 2) {
      flash('err', 'Category name must be at least 2 characters.');
      return;
    }
    setBusy(true);
    try {
      const id = editingCatId || `cat-${slugify(nameTrim) || Date.now()}`;
      const payload = {
        name: nameTrim.slice(0, LIMITS.CATEGORY_NAME_MAX),
        slug: (slugify(nameTrim) || id).slice(0, 100),
        description: cDesc.trim().slice(0, LIMITS.CATEGORY_DESC_MAX),
        imageUrl: cImage.trim().slice(0, LIMITS.URL_MAX),
        sortOrder: Number.isFinite(Number(cOrder)) ? Math.max(0, Number(cOrder)) : 1,
        updatedAt: serverTimestamp(),
      };
      if (editingCatId) {
        await updateDoc(doc(db, 'categories', id), payload);
        flash('ok', 'Category updated.');
      } else {
        await setDoc(doc(db, 'categories', id), { ...payload, createdAt: serverTimestamp() });
        flash('ok', 'Category created.');
      }
      setEditingCatId(null);
      setCName('');
      setCDesc('');
      setCImage('');
      setCOrder('1');
      await refreshPublicData();
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, 'categories');
      } catch {
        flash('err', 'Failed to save category.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('Delete this category?')) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'categories', id));
      await refreshPublicData();
      flash('ok', 'Category deleted.');
    } catch {
      flash('err', 'Failed to delete category.');
    } finally {
      setBusy(false);
    }
  };

  // --- Save Banner ---
  const handleSaveBanner = async (e: FormEvent) => {
    e.preventDefault();
    if (bTitle.trim().length < 2) {
      flash('err', 'Banner title is required.');
      return;
    }
    setBusy(true);
    try {
      const id = editingBannerId || `banner-${Date.now()}`;
      const payload = {
        title: bTitle.trim().slice(0, LIMITS.BANNER_TITLE_MAX),
        subtitle: bSubtitle.trim().slice(0, LIMITS.BANNER_SUBTITLE_MAX),
        imageUrl: bImage.trim().slice(0, LIMITS.URL_MAX),
        ctaLabel: bCtaLabel.trim().slice(0, LIMITS.CTA_LABEL_MAX),
        ctaTarget: bCtaTarget.trim().slice(0, LIMITS.CTA_TARGET_MAX),
        isActive: bActive,
        sortOrder: Number.isFinite(Number(bOrder)) ? Math.max(0, Number(bOrder)) : 1,
        updatedAt: serverTimestamp(),
      };
      if (editingBannerId) {
        await updateDoc(doc(db, 'banners', id), payload);
        flash('ok', 'Banner updated.');
      } else {
        await setDoc(doc(db, 'banners', id), { ...payload, createdAt: serverTimestamp() });
        flash('ok', 'Banner saved.');
      }
      setEditingBannerId(null);
      setBTitle('');
      setBSubtitle('');
      setBImage('');
      await refreshPublicData();
    } catch {
      flash('err', 'Failed to save banner.');
    } finally {
      setBusy(false);
    }
  };

  // --- Update Enquiry Status ---
  const handleEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'enquiries', id), { status, updatedAt: serverTimestamp() });
      await loadAdminRecords();
      flash('ok', 'Enquiry status updated.');
    } catch {
      flash('err', 'Failed to update enquiry status.');
    } finally {
      setBusy(false);
    }
  };

  // --- Save Testimonial ---
  const handleSaveTestimonial = async (e: FormEvent) => {
    e.preventDefault();
    if (tName.trim().length < 2 || tQuote.trim().length < 5) {
      flash('err', 'Please provide customer name and feedback quote.');
      return;
    }
    setBusy(true);
    try {
      const id = editingTestId || `test-${Date.now()}`;
      const payload = {
        customerName: tName.trim().slice(0, LIMITS.TESTIMONIAL_NAME_MAX),
        location: tLocation.trim().slice(0, LIMITS.TESTIMONIAL_LOCATION_MAX),
        quote: tQuote.trim().slice(0, LIMITS.TESTIMONIAL_QUOTE_MAX),
        permissionGranted: tPermission,
        isPublished: tPublished,
        isPlaceholder: tPlaceholder,
        updatedAt: serverTimestamp(),
      };
      if (editingTestId) {
        await updateDoc(doc(db, 'testimonials', id), payload);
        flash('ok', 'Testimonial updated.');
      } else {
        await setDoc(doc(db, 'testimonials', id), { ...payload, createdAt: serverTimestamp() });
        flash('ok', 'Testimonial added.');
      }
      setEditingTestId(null);
      setTName('');
      setTLocation('');
      setTQuote('');
      setTPermission(false);
      setTPublished(true);
      setTPlaceholder(false);
      await Promise.all([refreshPublicData(), loadAdminRecords()]);
    } catch {
      flash('err', 'Failed to save testimonial.');
    } finally {
      setBusy(false);
    }
  };

  // --- Save FAQ ---
  const handleSaveFaq = async (e: FormEvent) => {
    e.preventDefault();
    if (fQuestion.trim().length < 5 || fAnswer.trim().length < 5) {
      flash('err', 'Please provide both question and answer.');
      return;
    }
    setBusy(true);
    try {
      const id = editingFaqId || `faq-${Date.now()}`;
      const payload = {
        question: fQuestion.trim().slice(0, LIMITS.FAQ_QUESTION_MAX),
        answer: fAnswer.trim().slice(0, LIMITS.FAQ_ANSWER_MAX),
        sortOrder: Number.isFinite(Number(fOrder)) ? Math.max(0, Number(fOrder)) : 1,
        isPublished: fPublished,
        updatedAt: serverTimestamp(),
      };
      if (editingFaqId) {
        await updateDoc(doc(db, 'faqs', id), payload);
        flash('ok', 'FAQ updated.');
      } else {
        await setDoc(doc(db, 'faqs', id), { ...payload, createdAt: serverTimestamp() });
        flash('ok', 'FAQ added.');
      }
      setEditingFaqId(null);
      setFQuestion('');
      setFAnswer('');
      setFOrder('1');
      setFPublished(true);
      await Promise.all([refreshPublicData(), loadAdminRecords()]);
    } catch {
      flash('err', 'Failed to save FAQ.');
    } finally {
      setBusy(false);
    }
  };

  // --- Save Gallery Item ---
  const handleSaveGallery = async (e: FormEvent) => {
    e.preventDefault();
    if (gTitle.trim().length < 2 || !gImage.trim()) {
      flash('err', 'Gallery title and image URL are required.');
      return;
    }
    setBusy(true);
    try {
      const id = editingGalId || `gal-${Date.now()}`;
      const payload = {
        title: gTitle.trim().slice(0, LIMITS.GALLERY_TITLE_MAX),
        caption: gCaption.trim().slice(0, LIMITS.GALLERY_CAPTION_MAX),
        section: gSection,
        imageUrl: gImage.trim().slice(0, LIMITS.URL_MAX),
        altText: gTitle.trim().slice(0, LIMITS.ALT_MAX),
        isPlaceholder: gPlaceholder,
        sortOrder: Number.isFinite(Number(gOrder)) ? Math.max(0, Number(gOrder)) : 1,
        updatedAt: serverTimestamp(),
      };
      if (editingGalId) {
        await updateDoc(doc(db, 'gallery', id), payload);
        flash('ok', 'Gallery item updated.');
      } else {
        await setDoc(doc(db, 'gallery', id), { ...payload, createdAt: serverTimestamp() });
        flash('ok', 'Gallery photo added.');
      }
      setEditingGalId(null);
      setGTitle('');
      setGCaption('');
      setGImage('');
      setGPlaceholder(false);
      await refreshPublicData();
    } catch {
      flash('err', 'Failed to save gallery photo.');
    } finally {
      setBusy(false);
    }
  };

  // --- Save Business Settings ---
  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await setDoc(doc(db, 'settings', 'business'), {
        businessName: sForm.businessName.trim().slice(0, 120),
        tagline: sForm.tagline.trim().slice(0, 160),
        category: sForm.category.trim().slice(0, 100),
        address: sForm.address.trim().slice(0, 260),
        phone: sForm.phone.trim().slice(0, 30),
        whatsapp: sForm.whatsapp.trim().slice(0, 30),
        email: sForm.email.trim().slice(0, 160),
        websiteUrl: sForm.websiteUrl.trim().slice(0, 200),
        operatingHours: sForm.operatingHours.trim().slice(0, 400),
        aboutIntro: sForm.aboutIntro.trim().slice(0, 1200),
        mission: sForm.mission.trim().slice(0, 800),
        vision: sForm.vision.trim().slice(0, 800),
        coreValues: sForm.coreValues.trim().slice(0, 1200),
        qualityCommitment: sForm.qualityCommitment.trim().slice(0, 1000),
        servicePhilosophy: sForm.servicePhilosophy.trim().slice(0, 1000),
        mapQuery: sForm.mapQuery.trim().slice(0, 200),
        facebookUrl: sForm.facebookUrl.trim().slice(0, 300),
        instagramUrl: sForm.instagramUrl.trim().slice(0, 300),
        twitterUrl: sForm.twitterUrl.trim().slice(0, 300),
        whatsappOrderTemplate: sForm.whatsappOrderTemplate.trim().slice(0, 600),
        updatedAt: serverTimestamp(),
      });
      await refreshPublicData();
      flash('ok', 'Business details and About Us content saved.');
    } catch {
      flash('err', 'Failed to save business settings.');
    } finally {
      setBusy(false);
    }
  };

  // --- Auth Gates ---
  if (!authReady) {
    return (
      <div className="max-w-md mx-auto px-6 py-24 text-center text-sm text-[#526074]">
        Checking authentication status…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-6 py-24">
        <div className="bg-white border border-[#E2E6EC] p-8 space-y-6 text-center">
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-semibold text-[#102B50]">
              Administration Portal
            </h1>
            <p className="text-sm text-[#526074] leading-relaxed">
              Restricted to authorised administrators of {settings.businessName}. Sign in with your
              verified Google account to manage products, categories, enquiries, and business
              content.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#102B50] hover:bg-[#1B3E6E] transition-colors"
          >
            <LogIn className="w-4 h-4" />
            Sign In with Google
          </button>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="text-xs font-medium text-[#526074] hover:text-[#102B50]"
          >
            Return to public website
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-6 py-24">
        <div className="bg-white border border-[#E2E6EC] p-8 space-y-5 text-center">
          <ShieldAlert className="w-10 h-10 text-red-700 mx-auto" />
          <h1 className="font-display text-2xl font-semibold text-[#102B50]">
            Access Restricted
          </h1>
          <p className="text-sm text-[#526074] leading-relaxed">
            The account <span className="font-semibold text-[#102B50]">{user.email}</span> is not
            authorised to access the administration dashboard. Sign in with the verified business
            administrator account ({PRIMARY_ADMIN_EMAIL}).
          </p>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#102B50] hover:bg-[#1B3E6E]"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="text-xs font-medium text-[#526074] hover:text-[#102B50]"
            >
              Return to homepage
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'products', label: 'Products' },
    { id: 'categories', label: 'Categories' },
    { id: 'banners', label: 'Banners' },
    { id: 'enquiries', label: `Enquiries (${enquiries.length})` },
    { id: 'testimonials', label: 'Testimonials' },
    { id: 'faqs', label: 'FAQs' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'settings', label: 'Business Settings' },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E6EC] pb-6">
        <div>
          <p className="text-xs font-medium text-[#A6851B]">Administration Dashboard</p>
          <h1 className="font-display text-3xl font-semibold text-[#102B50]">
            Manage {settings.businessName}
          </h1>
          <p className="text-xs text-[#526074] mt-1">Signed in as {user.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleInitializeStarterContent()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#102B50] bg-[#F7F1DC] border border-[#D4AF37]/50 hover:bg-[#EFE5C2] disabled:opacity-60"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Save Starter Content to DB
          </button>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#102B50] border border-[#E2E6EC] hover:bg-[#F5F6F8]"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`p-4 border flex items-start gap-3 text-sm ${
            notice.type === 'ok'
              ? 'bg-[#F3FAF6] border-[#1D7A4C]/30 text-[#102B50]'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {notice.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 text-[#1D7A4C] shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
          )}
          <span className="flex-1">{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#E2E6EC] pb-4">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              tab === t.id
                ? 'bg-[#102B50] text-white'
                : 'bg-[#F5F6F8] text-[#526074] hover:text-[#102B50]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* PRODUCTS TAB */}
      {tab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleSaveProduct} className="lg:col-span-5 bg-[#F5F6F8] border border-[#E2E6EC] p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#102B50]">
              {editingProductId ? 'Edit Product' : 'Add New Product'}
            </h2>
            <div>
              <label className="block text-xs font-semibold mb-1">Product Name *</label>
              <input required maxLength={LIMITS.NAME_MAX} value={pName} onChange={(e) => setPName(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Category *</label>
              <select value={pCategoryId} onChange={(e) => setPCategoryId(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white">
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Price (₦ Naira)</label>
                <input type="number" min={0} step="1" value={pPrice} onChange={(e) => setPPrice(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white tabular-nums" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Availability</label>
                <select value={pAvailability} onChange={(e) => setPAvailability(e.target.value as AvailabilityStatus)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white">
                  {Object.entries(AVAILABILITY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-[#102B50]">
              <input type="checkbox" checked={pShowPrice} onChange={(e) => setPShowPrice(e.target.checked)} />
              Show Naira price publicly (uncheck for &ldquo;Price on enquiry&rdquo;)
            </label>
            <div>
              <label className="block text-xs font-semibold mb-1">Description *</label>
              <textarea required rows={3} maxLength={LIMITS.DESCRIPTION_MAX} value={pDesc} onChange={(e) => setPDesc(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <AdminImagePicker value={pImageUrl} onChange={setPImageUrl} folder="products" label="Product Image" />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Image Alt Text</label>
                <input maxLength={LIMITS.ALT_MAX} value={pAltText} onChange={(e) => setPAltText(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Variations (comma-separated)</label>
                <input value={pVariations} onChange={(e) => setPVariations(e.target.value)} placeholder="Small, Medium, Large" className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
              </div>
            </div>
            <div className="flex flex-wrap gap-4 text-xs text-[#102B50]">
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={pFeatured} onChange={(e) => setPFeatured(e.target.checked)} /> Featured
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={pLatest} onChange={(e) => setPLatest(e.target.checked)} /> Latest
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={pOffer} onChange={(e) => setPOffer(e.target.checked)} /> Special Offer
              </label>
            </div>
            {pOffer && (
              <div>
                <label className="block text-xs font-semibold mb-1">Offer Note (optional)</label>
                <input maxLength={LIMITS.OFFER_LABEL_MAX} value={pOfferLabel} onChange={(e) => setPOfferLabel(e.target.value)} placeholder="e.g., Seasonal Value Offer" className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
              </div>
            )}
            <div className="flex gap-2 pt-2">
              <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#102B50] hover:bg-[#1B3E6E] disabled:opacity-60">
                <Plus className="w-4 h-4" />
                {editingProductId ? 'Update Product' : 'Add Product'}
              </button>
              {editingProductId && (
                <button type="button" onClick={resetProductForm} className="px-4 py-2.5 text-sm font-medium border border-[#E2E6EC] bg-white">
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#102B50]">
              Catalogue ({products.length})
            </h2>
            {products.length === 0 ? (
              <p className="text-sm text-[#526074] border border-[#E2E6EC] p-6">
                No products saved yet. Use the form to add your first verified product.
              </p>
            ) : (
              <div className="divide-y divide-[#E2E6EC] border border-[#E2E6EC]">
                {products.map((p) => (
                  <div key={p.id} className="p-4 flex items-center justify-between gap-4 bg-white">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#102B50] truncate">{p.name}</p>
                      <p className="text-xs text-[#526074] tabular-nums">
                        {p.categoryName} · {formatNaira(p.priceNaira, p.showPrice)} · {AVAILABILITY_LABELS[p.availability]}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button type="button" onClick={() => editProduct(p)} className="p-2 text-[#102B50] hover:bg-[#F5F6F8]" aria-label={`Edit ${p.name}`}>
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button type="button" onClick={() => void handleDeleteProduct(p.id)} className="p-2 text-red-700 hover:bg-red-50" aria-label={`Delete ${p.name}`}>
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* CATEGORIES TAB */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleSaveCategory} className="lg:col-span-5 bg-[#F5F6F8] border border-[#E2E6EC] p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#102B50]">
              {editingCatId ? 'Edit Category' : 'Add Category'}
            </h2>
            <div>
              <label className="block text-xs font-semibold mb-1">Category Name *</label>
              <input required maxLength={LIMITS.CATEGORY_NAME_MAX} value={cName} onChange={(e) => setCName(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Description</label>
              <textarea rows={2} maxLength={LIMITS.CATEGORY_DESC_MAX} value={cDesc} onChange={(e) => setCDesc(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <AdminImagePicker value={cImage} onChange={setCImage} folder="categories" label="Category Image" />
            <div>
              <label className="block text-xs font-semibold mb-1">Sort Order</label>
              <input type="number" min={0} value={cOrder} onChange={(e) => setCOrder(e.target.value)} className="w-28 px-3 py-2 text-sm border border-[#E2E6EC] bg-white tabular-nums" />
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={busy} className="px-4 py-2.5 text-sm font-semibold text-white bg-[#102B50] hover:bg-[#1B3E6E]">
                {editingCatId ? 'Update Category' : 'Create Category'}
              </button>
              {editingCatId && (
                <button type="button" onClick={() => { setEditingCatId(null); setCName(''); setCDesc(''); setCImage(''); }} className="px-4 py-2.5 text-sm border border-[#E2E6EC] bg-white">
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 divide-y divide-[#E2E6EC] border border-[#E2E6EC]">
            {categories.map((cat: Category) => (
              <div key={cat.id} className="p-4 flex items-center justify-between gap-4 bg-white">
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#102B50]">{cat.name}</p>
                  <p className="text-xs text-[#526074] truncate">{cat.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCatId(cat.id);
                      setCName(cat.name);
                      setCDesc(cat.description);
                      setCImage(cat.imageUrl || '');
                      setCOrder(String(cat.sortOrder));
                    }}
                    className="p-2 text-[#102B50] hover:bg-[#F5F6F8]"
                    aria-label={`Edit ${cat.name}`}
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => void handleDeleteCategory(cat.id)} className="p-2 text-red-700 hover:bg-red-50" aria-label={`Delete ${cat.name}`}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BANNERS TAB */}
      {tab === 'banners' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleSaveBanner} className="lg:col-span-5 bg-[#F5F6F8] border border-[#E2E6EC] p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#102B50]">
              {editingBannerId ? 'Edit Banner' : 'Add Homepage Banner'}
            </h2>
            <div>
              <label className="block text-xs font-semibold mb-1">Heading *</label>
              <input required maxLength={LIMITS.BANNER_TITLE_MAX} value={bTitle} onChange={(e) => setBTitle(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Supporting Text</label>
              <textarea rows={3} maxLength={LIMITS.BANNER_SUBTITLE_MAX} value={bSubtitle} onChange={(e) => setBSubtitle(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <AdminImagePicker value={bImage} onChange={setBImage} folder="banners" label="Banner Image" />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Button Label</label>
                <input maxLength={LIMITS.CTA_LABEL_MAX} value={bCtaLabel} onChange={(e) => setBCtaLabel(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Order</label>
                <input type="number" min={0} value={bOrder} onChange={(e) => setBOrder(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white tabular-nums" />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs">
              <input type="checkbox" checked={bActive} onChange={(e) => setBActive(e.target.checked)} /> Active banner
            </label>
            <div className="flex gap-2">
              <button type="submit" disabled={busy} className="px-4 py-2.5 text-sm font-semibold text-white bg-[#102B50] hover:bg-[#1B3E6E]">
                {editingBannerId ? 'Update Banner' : 'Save Banner'}
              </button>
              {editingBannerId && (
                <button type="button" onClick={() => { setEditingBannerId(null); setBTitle(''); setBSubtitle(''); setBImage(''); }} className="px-4 py-2.5 text-sm border border-[#E2E6EC] bg-white">
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 divide-y divide-[#E2E6EC] border border-[#E2E6EC]">
            {banners.map((b: Banner) => (
              <div key={b.id} className="p-4 flex items-center justify-between gap-4 bg-white">
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#102B50]">{b.title}</p>
                  <p className="text-xs text-[#526074] truncate">
                    {b.isActive ? 'Active' : 'Hidden'} · {b.subtitle}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBannerId(b.id);
                      setBTitle(b.title);
                      setBSubtitle(b.subtitle);
                      setBImage(b.imageUrl || '');
                      setBCtaLabel(b.ctaLabel);
                      setBCtaTarget(b.ctaTarget);
                      setBActive(b.isActive);
                      setBOrder(String(b.sortOrder));
                    }}
                    className="p-2 text-[#102B50] hover:bg-[#F5F6F8]"
                    aria-label={`Edit ${b.title}`}
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm('Delete this banner?')) return;
                      await deleteDoc(doc(db, 'banners', b.id));
                      await refreshPublicData();
                      flash('ok', 'Banner deleted.');
                    }}
                    className="p-2 text-red-700 hover:bg-red-50"
                    aria-label={`Delete ${b.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ENQUIRIES TAB */}
      {tab === 'enquiries' && (
        <div className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#102B50]">
            Customer Enquiries ({enquiries.length})
          </h2>
          {enquiries.length === 0 ? (
            <p className="text-sm text-[#526074] border border-[#E2E6EC] p-6">
              No customer enquiries have been submitted yet.
            </p>
          ) : (
            <div className="space-y-4">
              {enquiries.map((enq) => (
                <div key={enq.id} className="border border-[#E2E6EC] bg-white p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-[#102B50]">{enq.subject}</h3>
                      <p className="text-xs text-[#526074]">
                        {enq.fullName} · <span className="tabular-nums">{enq.phone}</span>
                        {enq.email ? ` · ${enq.email}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={enq.status}
                        onChange={(e) => void handleEnquiryStatus(enq.id, e.target.value as EnquiryStatus)}
                        className="px-2.5 py-1.5 text-xs border border-[#E2E6EC] bg-[#F5F6F8]"
                        aria-label={`Status for ${enq.subject}`}
                      >
                        <option value="new">New</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="responded">Responded</option>
                        <option value="archived">Archived</option>
                      </select>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm('Delete this enquiry?')) return;
                          await deleteDoc(doc(db, 'enquiries', enq.id));
                          await loadAdminRecords();
                          flash('ok', 'Enquiry deleted.');
                        }}
                        className="p-1.5 text-red-700 hover:bg-red-50"
                        aria-label="Delete enquiry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-[#526074] leading-relaxed whitespace-pre-line">{enq.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TESTIMONIALS TAB */}
      {tab === 'testimonials' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleSaveTestimonial} className="lg:col-span-5 bg-[#F5F6F8] border border-[#E2E6EC] p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#102B50]">
              {editingTestId ? 'Edit Testimonial' : 'Add Testimonial'}
            </h2>
            <div>
              <label className="block text-xs font-semibold mb-1">Customer Name *</label>
              <input required maxLength={LIMITS.TESTIMONIAL_NAME_MAX} value={tName} onChange={(e) => setTName(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Location (optional)</label>
              <input maxLength={LIMITS.TESTIMONIAL_LOCATION_MAX} value={tLocation} onChange={(e) => setTLocation(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Review Quote *</label>
              <textarea required rows={3} maxLength={LIMITS.TESTIMONIAL_QUOTE_MAX} value={tQuote} onChange={(e) => setTQuote(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <div className="flex flex-col gap-2 text-xs text-[#102B50]">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={tPermission} onChange={(e) => setTPermission(e.target.checked)} /> Customer permission granted to show name
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={tPublished} onChange={(e) => setTPublished(e.target.checked)} /> Published on website
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={tPlaceholder} onChange={(e) => setTPlaceholder(e.target.checked)} /> Mark as placeholder
              </label>
            </div>
            <button type="submit" disabled={busy} className="px-4 py-2.5 text-sm font-semibold text-white bg-[#102B50] hover:bg-[#1B3E6E]">
              {editingTestId ? 'Update Testimonial' : 'Add Testimonial'}
            </button>
          </form>

          <div className="lg:col-span-7 divide-y divide-[#E2E6EC] border border-[#E2E6EC]">
            {(allTestimonials.length > 0 ? allTestimonials : testimonials).map((t) => (
              <div key={t.id} className="p-4 flex items-start justify-between gap-4 bg-white">
                <div className="min-w-0 space-y-1">
                  <p className="text-sm text-[#102B50] line-clamp-2">“{t.quote}”</p>
                  <p className="text-xs text-[#526074]">
                    {t.customerName} · {t.isPublished ? 'Published' : 'Draft'} · {t.permissionGranted ? 'Name approved' : 'Name hidden'}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTestId(t.id);
                      setTName(t.customerName);
                      setTLocation(t.location || '');
                      setTQuote(t.quote);
                      setTPermission(t.permissionGranted);
                      setTPublished(t.isPublished);
                      setTPlaceholder(t.isPlaceholder);
                    }}
                    className="p-2 text-[#102B50] hover:bg-[#F5F6F8]"
                    aria-label="Edit testimonial"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm('Delete this testimonial?')) return;
                      await deleteDoc(doc(db, 'testimonials', t.id));
                      await Promise.all([refreshPublicData(), loadAdminRecords()]);
                      flash('ok', 'Testimonial deleted.');
                    }}
                    className="p-2 text-red-700 hover:bg-red-50"
                    aria-label="Delete testimonial"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAQS TAB */}
      {tab === 'faqs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleSaveFaq} className="lg:col-span-5 bg-[#F5F6F8] border border-[#E2E6EC] p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#102B50]">
              {editingFaqId ? 'Edit FAQ' : 'Add FAQ'}
            </h2>
            <div>
              <label className="block text-xs font-semibold mb-1">Question *</label>
              <input required maxLength={LIMITS.FAQ_QUESTION_MAX} value={fQuestion} onChange={(e) => setFQuestion(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Answer *</label>
              <textarea required rows={4} maxLength={LIMITS.FAQ_ANSWER_MAX} value={fAnswer} onChange={(e) => setFAnswer(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <div className="flex items-center gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Order</label>
                <input type="number" min={0} value={fOrder} onChange={(e) => setFOrder(e.target.value)} className="w-24 px-3 py-2 text-sm border border-[#E2E6EC] bg-white tabular-nums" />
              </div>
              <label className="inline-flex items-center gap-2 text-xs pt-5">
                <input type="checkbox" checked={fPublished} onChange={(e) => setFPublished(e.target.checked)} /> Published
              </label>
            </div>
            <button type="submit" disabled={busy} className="px-4 py-2.5 text-sm font-semibold text-white bg-[#102B50] hover:bg-[#1B3E6E]">
              {editingFaqId ? 'Update FAQ' : 'Save FAQ'}
            </button>
          </form>

          <div className="lg:col-span-7 divide-y divide-[#E2E6EC] border border-[#E2E6EC]">
            {(allFaqs.length > 0 ? allFaqs : faqs).map((f) => (
              <div key={f.id} className="p-4 flex items-start justify-between gap-4 bg-white">
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#102B50]">{f.question}</p>
                  <p className="text-xs text-[#526074] line-clamp-2 mt-0.5">{f.answer}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingFaqId(f.id);
                      setFQuestion(f.question);
                      setFAnswer(f.answer);
                      setFOrder(String(f.sortOrder));
                      setFPublished(f.isPublished);
                    }}
                    className="p-2 text-[#102B50] hover:bg-[#F5F6F8]"
                    aria-label="Edit FAQ"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm('Delete this FAQ?')) return;
                      await deleteDoc(doc(db, 'faqs', f.id));
                      await Promise.all([refreshPublicData(), loadAdminRecords()]);
                      flash('ok', 'FAQ deleted.');
                    }}
                    className="p-2 text-red-700 hover:bg-red-50"
                    aria-label="Delete FAQ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GALLERY TAB */}
      {tab === 'gallery' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleSaveGallery} className="lg:col-span-5 bg-[#F5F6F8] border border-[#E2E6EC] p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#102B50]">
              {editingGalId ? 'Edit Gallery Photo' : 'Add Gallery Photo'}
            </h2>
            <div>
              <label className="block text-xs font-semibold mb-1">Title *</label>
              <input required maxLength={LIMITS.GALLERY_TITLE_MAX} value={gTitle} onChange={(e) => setGTitle(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Section</label>
              <select value={gSection} onChange={(e) => setGSection(e.target.value as GallerySection)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white">
                {Object.entries(GALLERY_SECTION_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Caption</label>
              <textarea rows={2} maxLength={LIMITS.GALLERY_CAPTION_MAX} value={gCaption} onChange={(e) => setGCaption(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <AdminImagePicker value={gImage} onChange={setGImage} folder="gallery" label="Gallery Image *" />
            <div className="flex items-center gap-4">
              <input type="number" min={0} value={gOrder} onChange={(e) => setGOrder(e.target.value)} className="w-24 px-3 py-2 text-sm border border-[#E2E6EC] bg-white tabular-nums" />
              <label className="inline-flex items-center gap-2 text-xs">
                <input type="checkbox" checked={gPlaceholder} onChange={(e) => setGPlaceholder(e.target.checked)} /> Placeholder visual
              </label>
            </div>
            <button type="submit" disabled={busy} className="px-4 py-2.5 text-sm font-semibold text-white bg-[#102B50] hover:bg-[#1B3E6E]">
              {editingGalId ? 'Update Photo' : 'Add Photo'}
            </button>
          </form>

          <div className="lg:col-span-7 divide-y divide-[#E2E6EC] border border-[#E2E6EC]">
            {gallery.map((g: GalleryItem) => (
              <div key={g.id} className="p-4 flex items-center justify-between gap-4 bg-white">
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#102B50] truncate">{g.title}</p>
                  <p className="text-xs text-[#526074]">
                    {GALLERY_SECTION_LABELS[g.section]} {g.isPlaceholder ? '· Placeholder' : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingGalId(g.id);
                      setGTitle(g.title);
                      setGCaption(g.caption || '');
                      setGSection(g.section);
                      setGImage(g.imageUrl);
                      setGPlaceholder(g.isPlaceholder);
                      setGOrder(String(g.sortOrder));
                    }}
                    className="p-2 text-[#102B50] hover:bg-[#F5F6F8]"
                    aria-label="Edit photo"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm('Delete this gallery entry?')) return;
                      await deleteDoc(doc(db, 'gallery', g.id));
                      await refreshPublicData();
                      flash('ok', 'Gallery entry deleted.');
                    }}
                    className="p-2 text-red-700 hover:bg-red-50"
                    aria-label="Delete photo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SETTINGS TAB */}
      {tab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="bg-[#F5F6F8] border border-[#E2E6EC] p-6 md:p-8 space-y-6">
          <h2 className="font-display text-2xl font-semibold text-[#102B50]">
            Business, WhatsApp & About Us Settings
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Business Name</label>
              <input required value={sForm.businessName} onChange={(e) => setSForm({ ...sForm, businessName: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Tagline / Slogan</label>
              <input value={sForm.tagline} onChange={(e) => setSForm({ ...sForm, tagline: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Telephone</label>
              <input required value={sForm.phone} onChange={(e) => setSForm({ ...sForm, phone: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white tabular-nums" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">WhatsApp Number (with country code)</label>
              <input required value={sForm.whatsapp} onChange={(e) => setSForm({ ...sForm, whatsapp: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white tabular-nums" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Email Address</label>
              <input required type="email" value={sForm.email} onChange={(e) => setSForm({ ...sForm, email: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Website URL</label>
              <input value={sForm.websiteUrl} onChange={(e) => setSForm({ ...sForm, websiteUrl: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Physical Address</label>
              <input required value={sForm.address} onChange={(e) => setSForm({ ...sForm, address: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Operating Hours (editable)</label>
              <textarea rows={2} value={sForm.operatingHours} onChange={(e) => setSForm({ ...sForm, operatingHours: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">WhatsApp Order Message Template</label>
              <textarea rows={2} value={sForm.whatsappOrderTemplate} onChange={(e) => setSForm({ ...sForm, whatsappOrderTemplate: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
              <p className="text-[11px] text-[#526074] mt-1">
                Supported tokens: [Product Name], [Quantity], [Price], [Variation], [Product Link]
              </p>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Google Maps Search Query</label>
              <input value={sForm.mapQuery} onChange={(e) => setSForm({ ...sForm, mapQuery: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Facebook URL (optional)</label>
              <input value={sForm.facebookUrl} onChange={(e) => setSForm({ ...sForm, facebookUrl: e.target.value })} placeholder="https://facebook.com/..." className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Instagram URL (optional)</label>
              <input value={sForm.instagramUrl} onChange={(e) => setSForm({ ...sForm, instagramUrl: e.target.value })} placeholder="https://instagram.com/..." className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
          </div>

          <div className="space-y-4 border-t border-[#E2E6EC] pt-6">
            <h3 className="font-display text-lg font-semibold text-[#102B50]">About Us Content</h3>
            <div>
              <label className="block text-xs font-semibold mb-1">Business Introduction</label>
              <textarea rows={3} value={sForm.aboutIntro} onChange={(e) => setSForm({ ...sForm, aboutIntro: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Mission</label>
                <textarea rows={3} value={sForm.mission} onChange={(e) => setSForm({ ...sForm, mission: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Vision</label>
                <textarea rows={3} value={sForm.vision} onChange={(e) => setSForm({ ...sForm, vision: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Core Values (separate with ·)</label>
              <input value={sForm.coreValues} onChange={(e) => setSForm({ ...sForm, coreValues: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Commitment to Quality</label>
                <textarea rows={3} value={sForm.qualityCommitment} onChange={(e) => setSForm({ ...sForm, qualityCommitment: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Customer Service Philosophy</label>
                <textarea rows={3} value={sForm.servicePhilosophy} onChange={(e) => setSForm({ ...sForm, servicePhilosophy: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white" />
              </div>
            </div>
          </div>

          <button type="submit" disabled={busy} className="px-6 py-3 text-sm font-semibold text-white bg-[#102B50] hover:bg-[#1B3E6E] disabled:opacity-60">
            Save All Settings
          </button>
        </form>
      )}
    </div>
  );
}
