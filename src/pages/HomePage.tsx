import { ArrowRight, MessageCircle, Phone, ShieldCheck, Tag, Users } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { SmartImage } from '../components/SmartImage.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { STUDIO_ASSETS, cleanPhoneDigits } from '../data/defaults.ts';

export function HomePage() {
  const {
    settings,
    categories,
    products,
    banners,
    testimonials,
    navigate,
    openWhatsAppOrder,
  } = useStore();

  const activeBanner = banners.find((b) => b.isActive) || banners[0];
  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 3);
  const latestProducts = products.filter((p) => p.isLatest).slice(0, 3);
  const offerProducts = products.filter((p) => p.isSpecialOffer).slice(0, 3);
  const showcaseProducts =
    featuredProducts.length > 0
      ? featuredProducts
      : latestProducts.length > 0
        ? latestProducts
        : products.slice(0, 3);

  const visibleTestimonials = testimonials.slice(0, 2);

  return (
    <div>
      {/* Hero Section: Full architectural retail presence */}
      <section className="relative bg-[#102B50] text-white">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={activeBanner?.imageUrl || STUDIO_ASSETS.heroComplex}
            alt="Ahlul Bait Shopping Complex modern storefront visual"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-35"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0A1C36]/95 via-[#102B50]/85 to-[#102B50]/45"
            aria-hidden="true"
          />
        </div>

        <div className="relative max-w-[1200px] mx-auto px-6 py-24 md:py-32">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs md:text-sm font-medium text-[#D4AF37] tracking-wide">
              Bamaina Town, Birnin Kudu L.G.A · Jigawa State, Nigeria
            </p>
            <h1 className="font-display text-4xl sm:text-5xl md:text-[3.5rem] font-semibold leading-[1.12] tracking-tight text-white">
              {activeBanner?.title || 'Welcome to Ahlul Bait Shopping Complex'}
            </h1>
            <p className="text-base md:text-lg text-white/85 leading-relaxed max-w-[60ch]">
              {activeBanner?.subtitle ||
                'Your trusted destination for quality general merchandise at affordable prices. We are committed to providing customers with convenient shopping and excellent service.'}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate('products')}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#102B50] bg-[#D4AF37] hover:bg-[#E0BE4F] transition-colors whitespace-nowrap"
              >
                Explore Our Products
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => openWhatsAppOrder()}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#1D7A4C] hover:bg-[#16603B] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Order on WhatsApp
              </button>
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white border border-white/40 hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                Contact Us
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Product Categories Section */}
      <section className="max-w-[1200px] mx-auto px-6 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-medium text-[#A6851B]">Shop by Department</p>
            <h2 className="font-display text-3xl font-semibold text-[#102B50]">
              General Merchandise Categories
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('products')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#102B50] hover:text-[#A6851B] transition-colors self-start md:self-auto whitespace-nowrap"
          >
            View full catalogue
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {categories.slice(0, 3).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate('products', { categoryId: cat.id })}
              className="group text-left bg-white border border-[#E2E6EC] transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md flex flex-col"
            >
              <SmartImage
                src={cat.imageUrl}
                alt={cat.name}
                aspectClass="aspect-[4/3]"
                fallbackLabel={cat.name}
                className="transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="p-6 space-y-2 flex-1 flex flex-col">
                <h3 className="font-display text-xl font-semibold text-[#102B50] group-hover:text-[#1B3E6E]">
                  {cat.name}
                </h3>
                <p className="text-sm text-[#526074] leading-relaxed flex-1">
                  {cat.description}
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#102B50] pt-2">
                  Browse items
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Featured / Latest / Special Offers Showcase */}
      <section className="bg-[#F5F6F8] border-y border-[#E2E6EC] py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-medium text-[#A6851B]">Storefront Selection</p>
              <h2 className="font-display text-3xl font-semibold text-[#102B50]">
                {featuredProducts.length > 0 ? 'Featured Products' : 'Product Catalogue'}
              </h2>
            </div>
            {products.length > 0 && (
              <button
                type="button"
                onClick={() => navigate('products')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#102B50] hover:text-[#A6851B] transition-colors self-start md:self-auto whitespace-nowrap"
              >
                Explore all products
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {showcaseProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {showcaseProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-[#E2E6EC] p-8 md:p-12 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              <div className="space-y-4">
                <h3 className="font-display text-2xl font-semibold text-[#102B50]">
                  New product listings are being prepared
                </h3>
                <p className="text-sm md:text-base text-[#526074] leading-relaxed">
                  We publish verified product photographs, Nigerian Naira (₦) prices, and live
                  stock availability directly from our store team. Looking for a specific household,
                  textile, or general merchandise item today? Message us directly on WhatsApp.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => openWhatsAppOrder()}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1D7A4C] hover:bg-[#16603B] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Ask About Stock
                  </button>
                  <a
                    href={`tel:${cleanPhoneDigits(settings.phone)}`}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#102B50] border border-[#E2E6EC] hover:bg-[#F5F6F8] transition-colors whitespace-nowrap tabular-nums"
                  >
                    <Phone className="w-4 h-4" />
                    Call {settings.phone}
                  </a>
                </div>
              </div>
              <SmartImage
                src={STUDIO_ASSETS.galleryDisplay}
                alt="Curated merchandise display placeholder at Ahlul Bait Shopping Complex"
                aspectClass="aspect-[16/9]"
                fallbackLabel="Ahlul Bait Shopping Complex"
              />
            </div>
          )}

          {offerProducts.length > 0 && (
            <div className="mt-16">
              <div className="flex items-end justify-between mb-6">
                <h3 className="font-display text-2xl font-semibold text-[#102B50]">
                  Special Offers
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {offerProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )}

          {latestProducts.length > 0 && latestProducts !== showcaseProducts && (
            <div className="mt-16">
              <div className="flex items-end justify-between mb-6">
                <h3 className="font-display text-2xl font-semibold text-[#102B50]">
                  Latest Arrivals
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {latestProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Us & About Split */}
      <section className="max-w-[1200px] mx-auto px-6 py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-stretch">
        <div className="flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <p className="text-xs font-medium text-[#A6851B]">Why Choose Us</p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#102B50] leading-tight">
              {settings.tagline}
            </h2>
            <p className="text-base text-[#526074] leading-relaxed">
              {settings.aboutIntro}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#E2E6EC]">
            <div className="space-y-2">
              <ShieldCheck className="w-5 h-5 text-[#A6851B]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#102B50]">Trusted Quality</h3>
              <p className="text-xs text-[#526074] leading-relaxed">
                Everyday merchandise sourced carefully for dependable household value.
              </p>
            </div>
            <div className="space-y-2">
              <Tag className="w-5 h-5 text-[#A6851B]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#102B50]">Fair Pricing</h3>
              <p className="text-xs text-[#526074] leading-relaxed">
                Clear prices listed in Nigerian Naira (₦) confirmed before every order.
              </p>
            </div>
            <div className="space-y-2">
              <Users className="w-5 h-5 text-[#A6851B]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#102B50]">Direct Support</h3>
              <p className="text-xs text-[#526074] leading-relaxed">
                Fast personal assistance via WhatsApp and direct store telephone.
              </p>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#102B50] hover:text-[#A6851B] transition-colors"
            >
              Read more about our business
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="h-full min-h-[300px]">
          <SmartImage
            src={STUDIO_ASSETS.storeInterior}
            alt="Ahlul Bait Shopping Complex spacious interior display visual"
            aspectClass="aspect-[4/3] lg:aspect-auto lg:h-full"
            fallbackLabel="Store Interior"
          />
        </div>
      </section>

      {/* Customer Testimonials Preview & Direct Contact CTA */}
      <section className="max-w-[1200px] mx-auto px-6 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 border border-[#E2E6EC] p-8 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold text-[#102B50]">
                Customer Testimonials
              </h2>
              <button
                type="button"
                onClick={() => navigate('testimonials')}
                className="text-xs font-semibold text-[#102B50] hover:text-[#A6851B] whitespace-nowrap"
              >
                View all
              </button>
            </div>
            <div className="space-y-6">
              {visibleTestimonials.map((t) => (
                <blockquote key={t.id} className="space-y-2 border-b last:border-b-0 border-[#F0F2F5] pb-5 last:pb-0">
                  <p className="text-sm md:text-base text-[#526074] leading-relaxed italic">
                    “{t.quote}”
                  </p>
                  <footer className="text-xs text-[#102B50] font-medium">
                    {t.permissionGranted ? t.customerName : 'Verified Customer Review Pending'}
                    {t.location ? ` · ${t.location}` : ''}
                    {t.isPlaceholder ? ' · Placeholder' : ''}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 bg-[#102B50] text-white p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#D4AF37]">Quick Ordering</p>
              <h2 className="font-display text-2xl font-semibold">
                Order directly via WhatsApp
              </h2>
              <p className="text-sm text-white/80 leading-relaxed">
                Confirm live availability, ask about delivery or in-store collection in Bamaina
                Town, and place your order directly with our team.
              </p>
            </div>
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => navigate('whatsapp-order')}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1D7A4C] hover:bg-[#16603B] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Open WhatsApp Order Guide
              </button>
              <p className="text-xs text-white/70 text-center tabular-nums">
                WhatsApp: {settings.whatsapp} · Tel: {settings.phone}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
