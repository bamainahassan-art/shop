import { useEffect, useState } from 'react';
import { ArrowLeft, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { SmartImage } from '../components/SmartImage.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import {
  cleanPhoneDigits,
  formatNaira,
} from '../data/defaults.ts';
import { AVAILABILITY_LABELS } from '../types.ts';

export function ProductDetailPage() {
  const {
    productIdParam,
    products,
    navigate,
    openWhatsAppOrder,
    settings,
  } = useStore();

  const product = products.find((p) => p.id === productIdParam) || null;
  const [selectedVariation, setSelectedVariation] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedVariation(product?.variations?.[0] || '');
    setQuantity(1);
  }, [product?.id]);

  if (!product) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 py-24 text-center space-y-5">
        <h1 className="font-display text-3xl font-semibold text-[#102B50]">
          Product not found
        </h1>
        <p className="text-sm text-[#526074] max-w-md mx-auto">
          This listing may have been removed or is no longer available in our online catalogue.
        </p>
        <button
          type="button"
          onClick={() => navigate('products')}
          className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#102B50] hover:bg-[#1B3E6E]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Our Products
        </button>
      </div>
    );
  }

  const priceText = formatNaira(product.priceNaira, product.showPrice);
  const availabilityText = AVAILABILITY_LABELS[product.availability];
  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.categoryId === product.categoryId)
    .slice(0, 3);

  const handleOrder = () => {
    const productLink = `${settings.websiteUrl.replace(/\/$/, '')}/#product/${encodeURIComponent(
      product.id,
    )}`;
    openWhatsAppOrder({
      productName: product.name,
      priceText,
      quantity,
      variation: selectedVariation || undefined,
      productLink,
      imageUrl: product.imageUrl,
    });
  };

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 space-y-16">
      <button
        type="button"
        onClick={() => navigate('products')}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#526074] hover:text-[#102B50]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Our Products
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Image Column */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 border border-[#E2E6EC] bg-white">
          <SmartImage
            src={product.imageUrl}
            alt={product.altText || product.name}
            aspectClass="aspect-[4/3]"
            fallbackLabel={product.name}
          />
        </div>

        {/* Contiguous Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div className="flex items-center gap-2 text-xs text-[#526074]">
            <span>{product.categoryName}</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                product.availability === 'in_stock'
                  ? 'text-[#1D7A4C] font-semibold'
                  : product.availability === 'low_stock'
                    ? 'text-[#8C6D14] font-semibold'
                    : 'text-[#526074] font-medium'
              }
            >
              {availabilityText}
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#102B50] leading-tight">
              {product.name}
            </h1>
            {product.offerLabel && (
              <p className="text-xs font-semibold text-[#A6851B]">{product.offerLabel}</p>
            )}
          </div>

          <p className="font-mono text-2xl font-medium text-[#102B50] tabular-nums border-y border-[#E2E6EC] py-4">
            {priceText}
          </p>

          <p className="text-sm md:text-base text-[#526074] leading-relaxed whitespace-pre-line">
            {product.description}
          </p>

          {product.variations && product.variations.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-[#102B50]">Available Variations</p>
              <div className="flex flex-wrap gap-2">
                {product.variations.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setSelectedVariation(v)}
                    className={`px-4 py-2 text-xs font-semibold border transition-colors whitespace-nowrap ${
                      selectedVariation === v
                        ? 'bg-[#102B50] text-white border-[#102B50]'
                        : 'bg-white text-[#102B50] border-[#E2E6EC] hover:border-[#102B50]'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-4 pt-2">
            <label htmlFor="pdp-qty" className="text-sm font-semibold text-[#102B50]">
              Quantity
            </label>
            <div className="inline-flex items-center border border-[#E2E6EC]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-11 h-11 text-base font-medium text-[#102B50] hover:bg-[#F5F6F8]"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <input
                id="pdp-qty"
                type="number"
                min={1}
                max={999}
                value={quantity}
                onChange={(e) => {
                  const val = Number.parseInt(e.target.value, 10);
                  setQuantity(Number.isFinite(val) && val > 0 ? Math.min(999, val) : 1);
                }}
                className="w-16 h-11 text-center text-sm font-medium tabular-nums border-x border-[#E2E6EC]"
              />
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(999, q + 1))}
                className="w-11 h-11 text-base font-medium text-[#102B50] hover:bg-[#F5F6F8]"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <button
              type="button"
              onClick={handleOrder}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#1D7A4C] hover:bg-[#16603B] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Order on WhatsApp
            </button>
            <a
              href={`tel:${cleanPhoneDigits(settings.phone)}`}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#102B50] border border-[#E2E6EC] hover:bg-[#F5F6F8] transition-colors tabular-nums"
            >
              <Phone className="w-4 h-4" />
              Call Store: {settings.phone}
            </a>
          </div>

          <p className="text-xs text-[#526074] leading-relaxed">
            Clicking “Order on WhatsApp” lets you review your pre-filled order message before
            sending it to {settings.whatsapp}. No online payment is taken on this site.
          </p>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="border-t border-[#E2E6EC] pt-14 space-y-8">
          <h2 className="font-display text-2xl font-semibold text-[#102B50]">
            Related Products
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
