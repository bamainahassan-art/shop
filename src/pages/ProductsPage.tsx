import { useEffect, useMemo, useState } from 'react';
import { Search, MessageCircle, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { SmartImage } from '../components/SmartImage.tsx';

type FilterTab = 'all' | 'featured' | 'latest' | 'offers';

export function ProductsPage() {
  const {
    products,
    categories,
    categoryFilterParam,
    loading,
    openWhatsAppOrder,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(categoryFilterParam || 'all');
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  useEffect(() => {
    setSelectedCategory(categoryFilterParam || 'all');
  }, [categoryFilterParam]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) return false;
      if (activeTab === 'featured' && !p.isFeatured) return false;
      if (activeTab === 'latest' && !p.isLatest) return false;
      if (activeTab === 'offers' && !p.isSpecialOffer) return false;
      if (q) {
        const hay = `${p.name} ${p.description} ${p.categoryName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, selectedCategory, activeTab, searchQuery]);

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-16 space-y-10">
      <div className="space-y-3 max-w-2xl">
        <p className="text-xs font-medium text-[#A6851B]">Product Catalogue</p>
        <h1 className="font-display text-4xl font-semibold text-[#102B50]">
          Our Products
        </h1>
        <p className="text-sm md:text-base text-[#526074] leading-relaxed">
          Browse available general merchandise with pricing in Nigerian Naira (₦). Select any item
          to review details, variations, and order directly on WhatsApp.
        </p>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-[#F5F6F8] border border-[#E2E6EC] p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#526074] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products or departments..."
              aria-label="Search products"
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-[#E2E6EC] focus:border-[#102B50]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#526074] hover:text-[#102B50]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Interactive Filter Segmented Tabs */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E2E6EC]">
            {(
              [
                { id: 'all', label: 'All Items' },
                { id: 'featured', label: 'Featured' },
                { id: 'latest', label: 'Latest' },
                { id: 'offers', label: 'Offers' },
              ] as { id: FilterTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-[#102B50] text-white'
                    : 'text-[#526074] hover:text-[#102B50]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Row */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E2E6EC]">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-[#102B50] text-white'
                : 'bg-white text-[#526074] border border-[#E2E6EC] hover:text-[#102B50]'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat.id
                  ? 'bg-[#102B50] text-white'
                  : 'bg-white text-[#526074] border border-[#E2E6EC] hover:text-[#102B50]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results Area */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {[1, 2, 3].map((n) => (
            <div key={n} className="border border-[#E2E6EC] bg-white animate-pulse">
              <div className="aspect-[4/3] bg-[#F5F6F8]" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-24 bg-[#F5F6F8]" />
                <div className="h-5 w-3/4 bg-[#F5F6F8]" />
                <div className="h-4 w-full bg-[#F5F6F8]" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="space-y-10">
          <div className="bg-white border border-[#E2E6EC] p-8 md:p-10 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#102B50]">
              Product catalogue is awaiting store inventory
            </h2>
            <p className="text-sm md:text-base text-[#526074] max-w-2xl leading-relaxed">
              We do not publish unverified prices or placeholder items as live stock. Management can
              add official products, categories, Naira prices, and photos from the Administration
              Dashboard. In the meantime, you can enquire directly about any item on WhatsApp.
            </p>
            <button
              type="button"
              onClick={() => openWhatsAppOrder()}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1D7A4C] hover:bg-[#16603B] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              Enquire on WhatsApp
            </button>
          </div>

          {/* Display browsable department previews */}
          <div className="space-y-4">
            <h3 className="font-display text-2xl font-semibold text-[#102B50]">
              Planned Store Departments
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {categories.map((cat) => (
                <div key={cat.id} className="border border-[#E2E6EC] bg-white">
                  <SmartImage
                    src={cat.imageUrl}
                    alt={cat.name}
                    aspectClass="aspect-[4/3]"
                    fallbackLabel={cat.name}
                  />
                  <div className="p-5 space-y-1.5">
                    <h4 className="font-semibold text-[#102B50]">{cat.name}</h4>
                    <p className="text-xs text-[#526074] leading-relaxed">{cat.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="border border-[#E2E6EC] p-12 text-center space-y-4">
          <p className="font-display text-xl font-semibold text-[#102B50]">
            No products match your filters
          </p>
          <p className="text-sm text-[#526074]">
            Try clearing your search or selecting a different category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setActiveTab('all');
            }}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#102B50] hover:bg-[#1B3E6E]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <p className="text-xs text-[#526074] tabular-nums">
            Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
