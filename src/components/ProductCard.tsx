import { MessageCircle } from 'lucide-react';
import { formatNaira } from '../data/defaults.ts';
import { AVAILABILITY_LABELS, type Product } from '../types.ts';
import { SmartImage } from './SmartImage.tsx';
import { useStore } from '../context/StoreContext.tsx';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { navigate, openWhatsAppOrder, settings } = useStore();
  const priceText = formatNaira(product.priceNaira, product.showPrice);
  const availabilityText = AVAILABILITY_LABELS[product.availability] || 'Check Availability';
  const isAvailable = product.availability !== 'out_of_stock';

  const handleOpenProduct = () => {
    navigate('product', { productId: product.id });
  };

  const handleOrder = () => {
    const productLink = `${settings.websiteUrl.replace(/\/$/, '')}/#product/${encodeURIComponent(
      product.id,
    )}`;
    openWhatsAppOrder({
      productName: product.name,
      priceText,
      quantity: 1,
      variation: product.variations?.[0],
      productLink,
      imageUrl: product.imageUrl,
    });
  };

  return (
    <article className="group flex flex-col bg-white border border-[#E2E6EC] transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={handleOpenProduct}
        className="w-full text-left focus-visible:outline-offset-[-2px]"
      >
        <SmartImage
          src={product.imageUrl}
          alt={product.altText || product.name}
          aspectClass="aspect-[4/3]"
          fallbackLabel={product.name}
          className="transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </button>

      <div className="flex flex-col flex-1 p-5 gap-3">
        <div className="flex items-center gap-2 text-xs text-[#526074] truncate">
          <span className="truncate">{product.categoryName}</span>
          <span aria-hidden="true">·</span>
          <span
            className={
              product.availability === 'in_stock'
                ? 'text-[#1D7A4C] font-medium shrink-0'
                : product.availability === 'low_stock'
                  ? 'text-[#8C6D14] font-medium shrink-0'
                  : 'text-[#526074] shrink-0'
            }
          >
            {availabilityText}
          </span>
        </div>

        <button
          type="button"
          onClick={handleOpenProduct}
          className="text-left focus-visible:outline-offset-2"
        >
          <h3 className="text-base font-semibold text-[#102B50] group-hover:text-[#1B3E6E] line-clamp-2 leading-snug">
            {product.name}
          </h3>
        </button>

        <p className="text-sm text-[#526074] line-clamp-2 leading-relaxed">
          {product.description}
        </p>

        <div className="mt-auto pt-4 border-t border-[#F0F2F5] flex items-center justify-between gap-3">
          <span className="font-mono text-[15px] font-medium text-[#102B50] tabular-nums">
            {priceText}
          </span>
          <button
            type="button"
            onClick={handleOrder}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isAvailable
                ? 'bg-[#1D7A4C] text-white hover:bg-[#16603B]'
                : 'bg-[#F5F6F8] text-[#102B50] hover:bg-[#E2E6EC]'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
            {isAvailable ? 'Order' : 'Enquire'}
          </button>
        </div>
      </div>
    </article>
  );
}
