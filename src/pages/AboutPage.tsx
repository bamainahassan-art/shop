import { ArrowRight, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { SmartImage } from '../components/SmartImage.tsx';
import { STUDIO_ASSETS } from '../data/defaults.ts';

export function AboutPage() {
  const { settings, navigate, openWhatsAppOrder } = useStore();

  const coreValueItems = settings.coreValues
    .split('·')
    .map((v) => v.trim())
    .filter(Boolean);

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-16 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-stretch">
        <div className="flex flex-col justify-center space-y-5">
          <p className="text-xs font-medium text-[#A6851B]">About Us</p>
          <h1 className="font-display text-4xl font-semibold text-[#102B50] leading-tight">
            {settings.businessName}
          </h1>
          <p className="text-base text-[#526074] leading-relaxed">
            {settings.aboutIntro}
          </p>
          <div className="pt-2 text-sm text-[#526074] space-y-1">
            <p>
              <span className="font-semibold text-[#102B50]">Category:</span> {settings.category}
            </p>
            <p>
              <span className="font-semibold text-[#102B50]">Location:</span> {settings.address}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 pt-3">
            <button
              type="button"
              onClick={() => navigate('products')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#102B50] hover:bg-[#1B3E6E] transition-colors"
            >
              Browse Products
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => openWhatsAppOrder()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D7A4C] hover:bg-[#16603B] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp
            </button>
          </div>
        </div>
        <div className="min-h-[300px]">
          <SmartImage
            src={STUDIO_ASSETS.storeInterior}
            alt="Interior visual placeholder for Ahlul Bait Shopping Complex"
            aspectClass="aspect-[4/3] lg:aspect-auto lg:h-full"
            fallbackLabel={settings.businessName}
          />
        </div>
      </div>

      {/* Mission & Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-[#E2E6EC] pt-14">
        <div className="space-y-3 bg-[#F5F6F8] p-8">
          <h2 className="font-display text-2xl font-semibold text-[#102B50]">Our Mission</h2>
          <p className="text-sm md:text-base text-[#526074] leading-relaxed">{settings.mission}</p>
        </div>
        <div className="space-y-3 bg-[#F5F6F8] p-8">
          <h2 className="font-display text-2xl font-semibold text-[#102B50]">Our Vision</h2>
          <p className="text-sm md:text-base text-[#526074] leading-relaxed">{settings.vision}</p>
        </div>
      </div>

      {/* Core Values */}
      <div className="space-y-6">
        <h2 className="font-display text-3xl font-semibold text-[#102B50]">Core Values</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {coreValueItems.map((val, idx) => (
            <div key={val} className="border-t border-[#E2E6EC] pt-5 space-y-2">
              <span className="text-xs font-mono text-[#A6851B] tabular-nums">
                {String(idx + 1).padStart(2, '0')}.
              </span>
              <p className="text-base font-semibold text-[#102B50]">{val}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Quality & Service Philosophy */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 border-t border-[#E2E6EC] pt-14">
        <div className="space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#102B50]">
            Commitment to Quality
          </h2>
          <p className="text-sm md:text-base text-[#526074] leading-relaxed">
            {settings.qualityCommitment}
          </p>
        </div>
        <div className="space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#102B50]">
            Customer Service Philosophy
          </h2>
          <p className="text-sm md:text-base text-[#526074] leading-relaxed">
            {settings.servicePhilosophy}
          </p>
        </div>
      </div>
    </div>
  );
}
