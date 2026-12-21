import { useEffect, useState } from 'react';
import { X, MessageCircle, ExternalLink, Copy, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../data/defaults.ts';

export function WhatsAppOrderModal() {
  const { whatsappDraft, closeWhatsAppOrder, settings } = useStore();
  const [quantity, setQuantity] = useState(1);
  const [customNote, setCustomNote] = useState('');
  const [messageText, setMessageText] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!whatsappDraft) return;
    const qty = whatsappDraft.quantity && whatsappDraft.quantity > 0 ? whatsappDraft.quantity : 1;
    setQuantity(qty);
    setCustomNote('');
    setCopied(false);
    setMessageText(
      buildWhatsAppMessage({
        template: settings.whatsappOrderTemplate,
        businessName: settings.businessName,
        productName: whatsappDraft.productName,
        priceText: whatsappDraft.priceText,
        quantity: qty,
        variation: whatsappDraft.variation,
        productLink: whatsappDraft.productLink,
      }),
    );
  }, [whatsappDraft, settings.businessName, settings.whatsappOrderTemplate]);

  useEffect(() => {
    if (!whatsappDraft) return;
    setMessageText(
      buildWhatsAppMessage({
        template: settings.whatsappOrderTemplate,
        businessName: settings.businessName,
        productName: whatsappDraft.productName,
        priceText: whatsappDraft.priceText,
        quantity,
        variation: whatsappDraft.variation,
        productLink: whatsappDraft.productLink,
        customNote,
      }),
    );
  }, [quantity, customNote, whatsappDraft, settings.businessName, settings.whatsappOrderTemplate]);

  if (!whatsappDraft) return null;

  const waUrl = buildWhatsAppUrl(settings.whatsapp, messageText);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1C36]/60 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-modal-title"
    >
      <div className="w-full max-w-lg bg-white border border-[#E2E6EC] shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E6EC]">
          <h2 id="wa-modal-title" className="font-display text-xl font-semibold text-[#102B50]">
            Review WhatsApp Message
          </h2>
          <button
            type="button"
            onClick={closeWhatsAppOrder}
            aria-label="Close WhatsApp order dialog"
            className="p-2 text-[#526074] hover:text-[#102B50] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {whatsappDraft.productName ? (
            <div className="bg-[#F5F6F8] p-4 space-y-1 text-sm">
              <p className="font-semibold text-[#102B50]">{whatsappDraft.productName}</p>
              <p className="text-[#526074] tabular-nums">
                {whatsappDraft.priceText || 'Price confirmed via WhatsApp'}
                {whatsappDraft.variation ? ` · ${whatsappDraft.variation}` : ''}
              </p>
            </div>
          ) : (
            <p className="text-sm text-[#526074] leading-relaxed">
              Send a direct enquiry to {settings.businessName} on WhatsApp ({settings.whatsapp}).
              Review or edit your message below before continuing.
            </p>
          )}

          {whatsappDraft.productName && (
            <div className="flex items-center justify-between gap-4">
              <label htmlFor="wa-qty" className="text-sm font-medium text-[#102B50]">
                Quantity
              </label>
              <div className="inline-flex items-center border border-[#E2E6EC]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 text-base font-medium text-[#102B50] hover:bg-[#F5F6F8]"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <input
                  id="wa-qty"
                  type="number"
                  min={1}
                  max={999}
                  value={quantity}
                  onChange={(e) => {
                    const parsed = Number.parseInt(e.target.value, 10);
                    setQuantity(Number.isFinite(parsed) && parsed > 0 ? Math.min(999, parsed) : 1);
                  }}
                  className="w-14 h-10 text-center text-sm font-medium tabular-nums border-x border-[#E2E6EC]"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(999, q + 1))}
                  className="w-10 h-10 text-base font-medium text-[#102B50] hover:bg-[#F5F6F8]"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="wa-note" className="block text-sm font-medium text-[#102B50]">
              Optional note (preferred delivery area or collection time)
            </label>
            <input
              id="wa-note"
              type="text"
              maxLength={240}
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="e.g., Collection in Bamaina tomorrow afternoon"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E2E6EC] focus:border-[#102B50]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="wa-preview" className="block text-sm font-medium text-[#102B50]">
                Message to send
              </label>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#526074] hover:text-[#102B50]"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy text'}
              </button>
            </div>
            <textarea
              id="wa-preview"
              rows={4}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#E2E6EC] bg-[#F5F6F8] leading-relaxed focus:bg-white focus:border-[#102B50]"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1D7A4C] hover:bg-[#16603B] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              Continue to WhatsApp
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={closeWhatsAppOrder}
              className="px-5 py-3 text-sm font-semibold text-[#102B50] border border-[#E2E6EC] hover:bg-[#F5F6F8] transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
          </div>
          <p className="text-xs text-[#526074]">
            Official WhatsApp desk: <span className="tabular-nums font-medium">{settings.whatsapp}</span>.
            No payment is collected on this website.
          </p>
        </div>
      </div>
    </div>
  );
}
