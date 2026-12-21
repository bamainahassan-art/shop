import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';

export function TestimonialsPage() {
  const { testimonials, settings, openWhatsAppOrder } = useStore();

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-16 space-y-12">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-medium text-[#A6851B]">Customer Testimonials</p>
        <h1 className="font-display text-4xl font-semibold text-[#102B50]">
          Customer Feedback & Reviews
        </h1>
        <p className="text-sm md:text-base text-[#526074] leading-relaxed">
          We publish genuine customer reviews and only display customer names where explicit
          permission has been granted.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {testimonials.map((t) => (
          <blockquote
            key={t.id}
            className="bg-[#F5F6F8] border border-[#E2E6EC] p-8 flex flex-col justify-between gap-6"
          >
            <p className="text-base text-[#102B50] leading-relaxed italic">“{t.quote}”</p>
            <footer className="text-xs text-[#526074] space-y-0.5 border-t border-[#E2E6EC] pt-4">
              <p className="font-semibold text-[#102B50]">
                {t.permissionGranted ? t.customerName : 'Verified Customer Review Pending'}
              </p>
              <p>
                {t.location || 'Bamaina Town'}
                {t.isPlaceholder ? ' · Placeholder awaiting genuine review' : ''}
              </p>
            </footer>
          </blockquote>
        ))}
      </div>

      <div className="border-t border-[#E2E6EC] pt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-semibold text-[#102B50]">
            Shopped with {settings.businessName}?
          </h2>
          <p className="text-sm text-[#526074]">
            Share your feedback with us directly on WhatsApp and let us know if we may publish it.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openWhatsAppOrder()}
          className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1D7A4C] hover:bg-[#16603B] whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4" />
          Share Feedback on WhatsApp
        </button>
      </div>
    </div>
  );
}
