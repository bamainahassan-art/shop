import { useMemo, useState } from 'react';
import { MessageCircle, ExternalLink, Copy, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  formatNaira,
} from '../data/defaults.ts';

export function WhatsAppOrderPage() {
  const { settings, products } = useStore();
  const [selectedProductId, setSelectedProductId] = useState('');
  const [manualProductName, setManualProductName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  const selectedProduct = products.find((p) => p.id === selectedProductId);

  const composedMessage = useMemo(() => {
    const name = selectedProduct?.name || manualProductName.trim();
    const priceText = selectedProduct
      ? formatNaira(selectedProduct.priceNaira, selectedProduct.showPrice)
      : 'To be confirmed';
    const link = selectedProduct
      ? `${settings.websiteUrl.replace(/\/$/, '')}/#product/${encodeURIComponent(
          selectedProduct.id,
        )}`
      : '';
    return buildWhatsAppMessage({
      template: settings.whatsappOrderTemplate,
      businessName: settings.businessName,
      productName: name || undefined,
      priceText,
      quantity,
      variation: selectedProduct?.variations?.[0],
      productLink: link,
      customNote: note,
    });
  }, [selectedProduct, manualProductName, quantity, note, settings]);

  const waUrl = buildWhatsAppUrl(settings.whatsapp, composedMessage);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-16 space-y-14">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-medium text-[#A6851B]">WhatsApp Ordering</p>
        <h1 className="font-display text-4xl font-semibold text-[#102B50]">
          Order Directly on WhatsApp
        </h1>
        <p className="text-sm md:text-base text-[#526074] leading-relaxed">
          Place orders or confirm live stock directly with our sales desk at{' '}
          <span className="font-semibold text-[#102B50] tabular-nums">{settings.whatsapp}</span>.
          No online payments or shopping cart accounts are required.
        </p>
      </div>

      {/* 3-Step Ordering Guide */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-y border-[#E2E6EC] py-10">
        {[
          {
            num: '01.',
            title: 'Select or name an item',
            text: 'Choose a listed product below or type the general merchandise item you are looking for.',
          },
          {
            num: '02.',
            title: 'Review your message',
            text: 'Confirm the quantity, price reference, and any delivery or collection note before sending.',
          },
          {
            num: '03.',
            title: 'Confirm with our team',
            text: 'Open WhatsApp to chat directly with Ahlul Bait Shopping Complex and confirm availability.',
          },
        ].map((step) => (
          <div key={step.num} className="space-y-2">
            <span className="text-xs font-mono text-[#A6851B] tabular-nums">{step.num}</span>
            <h2 className="text-lg font-semibold text-[#102B50]">{step.title}</h2>
            <p className="text-sm text-[#526074] leading-relaxed">{step.text}</p>
          </div>
        ))}
      </div>

      {/* Interactive Composer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-5">
          <h2 className="font-display text-2xl font-semibold text-[#102B50]">
            Prepare Your Order Message
          </h2>

          {products.length > 0 && (
            <div className="space-y-1.5">
              <label htmlFor="wo-product" className="block text-sm font-medium text-[#102B50]">
                Choose a listed product (optional)
              </label>
              <select
                id="wo-product"
                value={selectedProductId}
                onChange={(e) => {
                  setSelectedProductId(e.target.value);
                  if (e.target.value) setManualProductName('');
                }}
                className="w-full px-3.5 py-2.5 text-sm border border-[#E2E6EC] bg-white focus:border-[#102B50]"
              >
                <option value="">Type an item manually or general enquiry</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatNaira(p.priceNaira, p.showPrice)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {!selectedProduct && (
            <div className="space-y-1.5">
              <label htmlFor="wo-manual" className="block text-sm font-medium text-[#102B50]">
                Product or item name (optional)
              </label>
              <input
                id="wo-manual"
                type="text"
                maxLength={140}
                value={manualProductName}
                onChange={(e) => setManualProductName(e.target.value)}
                placeholder="e.g., Household storage set or fabric bundle"
                className="w-full px-3.5 py-2.5 text-sm border border-[#E2E6EC] focus:border-[#102B50]"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="wo-qty" className="block text-sm font-medium text-[#102B50]">
              Quantity
            </label>
            <input
              id="wo-qty"
              type="number"
              min={1}
              max={999}
              value={quantity}
              onChange={(e) => {
                const parsed = Number.parseInt(e.target.value, 10);
                setQuantity(Number.isFinite(parsed) && parsed > 0 ? Math.min(999, parsed) : 1);
              }}
              className="w-32 px-3.5 py-2.5 text-sm border border-[#E2E6EC] tabular-nums focus:border-[#102B50]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="wo-note" className="block text-sm font-medium text-[#102B50]">
              Delivery or collection note
            </label>
            <textarea
              id="wo-note"
              rows={3}
              maxLength={300}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Share your preferred collection time or delivery location enquiry..."
              className="w-full px-3.5 py-2.5 text-sm border border-[#E2E6EC] focus:border-[#102B50]"
            />
          </div>
        </div>

        <div className="bg-[#F5F6F8] border border-[#E2E6EC] p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#102B50]">Message Preview</h2>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#526074] hover:text-[#102B50]"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy message'}
              </button>
            </div>
            <div className="bg-white border border-[#E2E6EC] p-4 text-sm text-[#102B50] leading-relaxed whitespace-pre-wrap">
              {composedMessage}
            </div>
            <p className="text-xs text-[#526074]">
              Recipient: <span className="tabular-nums font-medium">{settings.whatsapp}</span>
            </p>
          </div>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#1D7A4C] hover:bg-[#16603B] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Open WhatsApp & Review Before Sending
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
