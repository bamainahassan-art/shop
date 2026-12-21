import { useState } from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';

export function FaqPage() {
  const { faqs, navigate, openWhatsAppOrder } = useStore();
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <div className="max-w-[900px] mx-auto px-6 py-16 space-y-12">
      <div className="space-y-3">
        <p className="text-xs font-medium text-[#A6851B]">Help & Guidance</p>
        <h1 className="font-display text-4xl font-semibold text-[#102B50]">
          Frequently Asked Questions
        </h1>
        <p className="text-sm md:text-base text-[#526074] leading-relaxed">
          Answers to common questions about ordering, location, stock availability, payment,
          collection, and delivery enquiries.
        </p>
      </div>

      <div className="divide-y divide-[#E2E6EC] border-y border-[#E2E6EC]">
        {faqs.map((faq) => {
          const isOpen = openId === faq.id;
          return (
            <div key={faq.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                className="w-full py-5 flex items-center justify-between gap-4 text-left hover:text-[#1B3E6E]"
              >
                <span className="text-base font-semibold text-[#102B50]">{faq.question}</span>
                <ChevronDown
                  className={`w-5 h-5 text-[#A6851B] shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="pb-6 pr-8 text-sm md:text-base text-[#526074] leading-relaxed whitespace-pre-line">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-[#F5F6F8] border border-[#E2E6EC] p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-semibold text-[#102B50]">
            Still have a question?
          </h2>
          <p className="text-sm text-[#526074]">
            Our team is happy to assist by WhatsApp, phone, or enquiry form.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => openWhatsAppOrder()}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D7A4C] hover:bg-[#16603B] whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Us
          </button>
          <button
            type="button"
            onClick={() => navigate('contact')}
            className="px-5 py-2.5 text-sm font-semibold text-[#102B50] bg-white border border-[#E2E6EC] hover:bg-[#F5F6F8] whitespace-nowrap"
          >
            Contact Form
          </button>
        </div>
      </div>
    </div>
  );
}
