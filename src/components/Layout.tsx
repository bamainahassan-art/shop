import { useEffect, useState, type ReactNode } from 'react';
import { Menu, X, MessageCircle, Phone, Mail, MapPin } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { BrandMark } from './BrandMark.tsx';
import type { PageRoute } from '../types.ts';
import { buildWhatsAppUrl, cleanPhoneDigits, safeExternalUrl } from '../data/defaults.ts';

const PRIMARY_NAV: { label: string; route: PageRoute }[] = [
  { label: 'Home', route: 'home' },
  { label: 'About', route: 'about' },
  { label: 'Products', route: 'products' },
  { label: 'Gallery', route: 'gallery' },
  { label: 'Contact', route: 'contact' },
];

const MOBILE_NAV: { label: string; route: PageRoute }[] = [
  { label: 'Home', route: 'home' },
  { label: 'About Us', route: 'about' },
  { label: 'Our Products', route: 'products' },
  { label: 'WhatsApp Ordering', route: 'whatsapp-order' },
  { label: 'Gallery', route: 'gallery' },
  { label: 'Testimonials', route: 'testimonials' },
  { label: 'FAQ', route: 'faq' },
  { label: 'Contact Us', route: 'contact' },
];

export function Layout({ children }: { children: ReactNode }) {
  const { route, navigate, settings, openWhatsAppOrder } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [gmpQuotaBanner, setGmpQuotaBanner] = useState(false);

  useEffect(() => {
    const handler = () => setGmpQuotaBanner(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  const handleNav = (nextRoute: PageRoute) => {
    setMobileOpen(false);
    navigate(nextRoute);
  };

  const phoneHref = `tel:${cleanPhoneDigits(settings.phone)}`;
  const waHref = buildWhatsAppUrl(settings.whatsapp);
  const mailHref = `mailto:${settings.email}`;

  const facebookHref = safeExternalUrl(settings.facebookUrl);
  const instagramHref = safeExternalUrl(settings.instagramUrl);
  const twitterHref = safeExternalUrl(settings.twitterUrl);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#102B50]">
      {gmpQuotaBanner && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Top Bar Contract: 3 zones — Wordmark | 5 concise links | 1 primary action */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E2E6EC]">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNav('home');
            }}
            className="focus-visible:outline-offset-4 whitespace-nowrap shrink-0"
            aria-label="Ahlul Bait Shopping Complex Home"
          >
            <span className="hidden xl:inline-flex">
              <BrandMark />
            </span>
            <span className="xl:hidden inline-flex">
              <BrandMark compact />
            </span>
          </a>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#526074]"
            aria-label="Primary navigation"
          >
            {PRIMARY_NAV.map((item) => {
              const active =
                route === item.route || (item.route === 'products' && route === 'product');
              return (
                <a
                  key={item.route}
                  href={`#${item.route}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.route);
                  }}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    active
                      ? 'text-[#102B50] border-[#D4AF37]'
                      : 'border-transparent hover:text-[#102B50] hover:border-[#E2E6EC]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openWhatsAppOrder()}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#102B50] hover:bg-[#1B3E6E] transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
              Order on WhatsApp
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#102B50] hover:bg-[#F5F6F8] transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[#E2E6EC] bg-white">
            <nav className="px-6 py-4 flex flex-col divide-y divide-[#F0F2F5]" aria-label="Mobile navigation">
              {MOBILE_NAV.map((item) => (
                <a
                  key={item.route}
                  href={`#${item.route}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.route);
                  }}
                  className={`py-3 text-sm font-medium ${
                    route === item.route ? 'text-[#102B50] font-semibold' : 'text-[#526074]'
                  }`}
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openWhatsAppOrder();
                }}
                className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#1D7A4C]"
              >
                <MessageCircle className="w-4 h-4" />
                Order on WhatsApp
              </button>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-[#102B50] text-white mt-20">
        <div className="max-w-[1200px] mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <BrandMark inverted compact />
            <p className="text-sm text-white/80 leading-relaxed max-w-xs">
              {settings.tagline}
            </p>
            <p className="text-xs text-white/65">{settings.category}</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#D4AF37] mb-4">Explore</h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              {[
                { label: 'Home', route: 'home' as PageRoute },
                { label: 'About Us', route: 'about' as PageRoute },
                { label: 'Our Products', route: 'products' as PageRoute },
                { label: 'WhatsApp Ordering', route: 'whatsapp-order' as PageRoute },
              ].map((item) => (
                <li key={item.route}>
                  <a
                    href={`#${item.route}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(item.route);
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#D4AF37] mb-4">Customer Care</h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              {[
                { label: 'Gallery', route: 'gallery' as PageRoute },
                { label: 'Customer Testimonials', route: 'testimonials' as PageRoute },
                { label: 'Frequently Asked Questions', route: 'faq' as PageRoute },
                { label: 'Contact Us', route: 'contact' as PageRoute },
              ].map((item) => (
                <li key={item.route}>
                  <a
                    href={`#${item.route}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(item.route);
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 text-sm text-white/80">
            <h3 className="text-sm font-semibold text-[#D4AF37] mb-4">Contact Details</h3>
            <p className="flex items-start gap-2.5 leading-relaxed">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#D4AF37]" aria-hidden="true" />
              <span>{settings.address}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 shrink-0 text-[#D4AF37]" aria-hidden="true" />
              <a href={phoneHref} className="hover:text-white tabular-nums">
                {settings.phone}
              </a>
            </p>
            <p className="flex items-center gap-2.5">
              <MessageCircle className="w-4 h-4 shrink-0 text-[#D4AF37]" aria-hidden="true" />
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white tabular-nums"
              >
                {settings.whatsapp}
              </a>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 shrink-0 text-[#D4AF37]" aria-hidden="true" />
              <a href={mailHref} className="hover:text-white break-all">
                {settings.email}
              </a>
            </p>

            {(facebookHref || instagramHref || twitterHref) && (
              <div className="flex items-center gap-4 pt-2 text-xs text-white/75">
                {facebookHref && (
                  <a href={facebookHref} target="_blank" rel="noopener noreferrer" className="hover:text-white underline">
                    Facebook
                  </a>
                )}
                {instagramHref && (
                  <a href={instagramHref} target="_blank" rel="noopener noreferrer" className="hover:text-white underline">
                    Instagram
                  </a>
                )}
                {twitterHref && (
                  <a href={twitterHref} target="_blank" rel="noopener noreferrer" className="hover:text-white underline">
                    X / Twitter
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-[1200px] mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/65">
            <p>© {new Date().getFullYear()} {settings.businessName}. All rights reserved.</p>
            <div className="flex items-center gap-5">
              <span>Prices displayed in Nigerian Naira (₦)</span>
              <a
                href="#admin"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('admin');
                }}
                className="text-white/45 hover:text-white/80 transition-colors"
              >
                Staff Portal
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Compact Floating WhatsApp Button (respects mobile sticky cap) */}
      {route !== 'admin' && (
        <button
          type="button"
          onClick={() => openWhatsAppOrder()}
          aria-label="Chat and order on WhatsApp"
          className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#1D7A4C] hover:bg-[#16603B] shadow-lg transition-transform hover:-translate-y-0.5 whitespace-nowrap"
        >
          <MessageCircle className="w-5 h-5" aria-hidden="true" />
          <span className="hidden sm:inline">WhatsApp</span>
        </button>
      )}
    </div>
  );
}
