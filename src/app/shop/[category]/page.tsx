'use client';

import { useState, useMemo } from 'react';
import { notFound, useParams } from 'next/navigation';
import Link from 'next/link';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ChatHub from '@/components/ChatHub';
import ProductCard from '@/components/ProductCard';
import { CATEGORIES, PRODUCTS } from '@/config/site';

export default function CategoryPage() {
  const { category } = useParams<{ category: string }>();
  const cat = CATEGORIES.find((c) => c.slug === category);

  const [lengthFilter, setLengthFilter] = useState<string>('all');
  const [conditionFilter, setConditionFilter] = useState<'all' | 'new' | 'used'>('all');

  if (!cat) notFound();

  const allCatProducts = PRODUCTS.filter((p) => p.category === cat.slug);

  const availableLengths = useMemo(() => {
    const lengths = [...new Set(allCatProducts.map((p) => p.lengthFt))].sort((a, b) => a - b);
    return lengths;
  }, [allCatProducts]);

  const filtered = useMemo(() => {
    return allCatProducts.filter((p) => {
      const lenMatch = lengthFilter === 'all' || String(p.lengthFt) === lengthFilter;
      const condMatch =
        conditionFilter === 'all' ||
        (conditionFilter === 'new' && p.conditionOptions.some((o) => o.id === 'new')) ||
        (conditionFilter === 'used' && p.conditionOptions.some((o) => o.id === 'used'));
      return lenMatch && condMatch;
    });
  }, [allCatProducts, lengthFilter, conditionFilter]);

  const hasMultipleLengths = availableLengths.length > 1;
  const hasUsedOptions = allCatProducts.some((p) => p.conditionOptions.some((o) => o.id === 'used'));
  const showFilters = hasMultipleLengths || hasUsedOptions;

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <AnnouncementBar />
      <Nav />

      <main id="main">
        <section className="bg-white border-b border-[#E4E0D6]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
            <div className="flex items-center gap-2 text-xs text-[#787F7A] mb-4">
              <Link href="/" className="hover:text-[#141C18]">Home</Link>
              <span>/</span>
              <Link href="/shop/" className="hover:text-[#141C18]">Shop</Link>
              <span>/</span>
              <span className="text-[#A67C52] font-medium">{cat.name}</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#141C18]">
              {cat.name}
            </h1>
            <p className="mt-3 text-base text-[#4A544F] max-w-2xl leading-relaxed">
              {cat.description} All prices include 10% Australian GST with automated postcode
              delivery calculation from Brisbane QLD 4121.
            </p>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16 space-y-8">
          {showFilters && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-[#E4E0D6] pb-5">
              {hasMultipleLengths && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="uppercase tracking-[0.14em] text-[#787F7A] font-semibold">
                    Length:
                  </span>
                  <button
                    type="button"
                    onClick={() => setLengthFilter('all')}
                    className={`px-3 py-1.5 font-mono uppercase transition-colors cursor-pointer ${
                      lengthFilter === 'all'
                        ? 'bg-[#A67C52] text-white font-semibold'
                        : 'bg-white border border-[#E4E0D6] text-[#4A544F] hover:border-[#141C18]'
                    }`}
                  >
                    Any
                  </button>
                  {availableLengths.map((len) => (
                    <button
                      key={len}
                      type="button"
                      onClick={() => setLengthFilter(String(len))}
                      className={`px-3 py-1.5 font-mono uppercase transition-colors cursor-pointer ${
                        lengthFilter === String(len)
                          ? 'bg-[#A67C52] text-white font-semibold'
                          : 'bg-white border border-[#E4E0D6] text-[#4A544F] hover:border-[#141C18]'
                      }`}
                    >
                      {len}ft
                    </button>
                  ))}
                </div>
              )}

              {hasUsedOptions && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="uppercase tracking-[0.14em] text-[#787F7A] font-semibold">
                    Condition:
                  </span>
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'new', label: 'New Available' },
                    { id: 'used', label: 'Used Available' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setConditionFilter(opt.id as 'all' | 'new' | 'used')}
                      className={`px-3 py-1.5 uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                        conditionFilter === opt.id
                          ? 'bg-[#141C18] text-white font-semibold'
                          : 'bg-white border border-[#E4E0D6] text-[#4A544F] hover:border-[#141C18]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="bg-white border border-[#E4E0D6] p-12 text-center space-y-3">
              <p className="font-display text-2xl text-[#141C18]">
                No containers match those filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setLengthFilter('all');
                  setConditionFilter('all');
                }}
                className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A67C52] hover:text-[#141C18] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
      <ChatHub />
    </div>
  );
}
