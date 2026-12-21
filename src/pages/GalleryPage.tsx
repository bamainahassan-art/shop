import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { SmartImage } from '../components/SmartImage.tsx';
import { GALLERY_SECTION_LABELS, type GalleryItem, type GallerySection } from '../types.ts';

type FilterValue = 'all' | GallerySection;

export function GalleryPage() {
  const { gallery } = useStore();
  const [filter, setFilter] = useState<FilterValue>('all');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const visibleItems = useMemo(() => {
    if (filter === 'all') return gallery;
    return gallery.filter((item) => item.section === filter);
  }, [gallery, filter]);

  const sections: { value: FilterValue; label: string }[] = [
    { value: 'all', label: 'All Photos' },
    { value: 'shop', label: 'Shop' },
    { value: 'products', label: 'Products' },
    { value: 'activities', label: 'Activities' },
    { value: 'new_arrivals', label: 'New Arrivals' },
    { value: 'promotions', label: 'Promotions' },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-16 space-y-10">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-medium text-[#A6851B]">Visual Showcase</p>
        <h1 className="font-display text-4xl font-semibold text-[#102B50]">
          Gallery
        </h1>
        <p className="text-sm md:text-base text-[#526074] leading-relaxed">
          Photographs of our shopping complex, product displays, new arrivals, and promotions.
          Placeholder visuals shown before official photography upload are clearly labelled.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#E2E6EC] pb-5">
        {sections.map((sec) => (
          <button
            key={sec.value}
            type="button"
            onClick={() => setFilter(sec.value)}
            className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              filter === sec.value
                ? 'bg-[#102B50] text-white'
                : 'bg-[#F5F6F8] text-[#526074] hover:text-[#102B50]'
            }`}
          >
            {sec.label}
          </button>
        ))}
      </div>

      {visibleItems.length === 0 ? (
        <div className="border border-[#E2E6EC] p-12 text-center text-sm text-[#526074]">
          No gallery photographs have been added to this section yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {visibleItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxItem(item)}
              className="group text-left bg-white border border-[#E2E6EC] hover:shadow-md transition-shadow flex flex-col"
            >
              <SmartImage
                src={item.imageUrl}
                alt={item.altText || item.title}
                aspectClass="aspect-[4/3]"
                fallbackLabel={item.title}
                className="transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="p-5 space-y-1.5">
                <p className="text-xs text-[#526074]">
                  {GALLERY_SECTION_LABELS[item.section]}
                  {item.isPlaceholder ? ' · Placeholder' : ''}
                </p>
                <h2 className="text-base font-semibold text-[#102B50]">{item.title}</h2>
                {item.caption && (
                  <p className="text-xs text-[#526074] leading-relaxed line-clamp-2">
                    {item.caption}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1C36]/80 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="max-w-3xl w-full bg-white border border-[#E2E6EC] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC]">
              <div>
                <h3 className="font-semibold text-[#102B50]">{lightboxItem.title}</h3>
                <p className="text-xs text-[#526074]">
                  {GALLERY_SECTION_LABELS[lightboxItem.section]}
                  {lightboxItem.isPlaceholder ? ' · Placeholder visual' : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close image preview"
                className="p-2 text-[#526074] hover:text-[#102B50]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <SmartImage
              src={lightboxItem.imageUrl}
              alt={lightboxItem.altText || lightboxItem.title}
              aspectClass="aspect-[16/10]"
              fallbackLabel={lightboxItem.title}
            />
            {lightboxItem.caption && (
              <p className="px-5 py-4 text-sm text-[#526074]">{lightboxItem.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
