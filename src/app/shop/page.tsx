'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ChatHub from '@/components/ChatHub';
import ProductCard from '@/components/ProductCard';
import { CATEGORIES, PRODUCTS } from '@/config/site';

export default function ShopPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [lengthFilter, setLengthFilter] = useState<string>('all');
  const [specFilter, setSpecFilter] = useState<'all' | 'high-cube' | 'used-available'>('all');

  const filtered = useMemo(() => {
    return PRODUCTS.filter((p) => {
      const catMatch = selectedCategory === 'all' || p.category === selectedCategory;
      const lenMatch = lengthFilter === 'all' || String(p.lengthFt) === lengthFilter;
      const specMatch =
        specFilter === 'all' ||
        (specFilter === 'high-cube' && Boolean(p.isHighCube)) ||
        (specFilter === 'used-available' &&
          p.conditionOptions.some((opt) => opt.id === 'used'));
      return catMatch && lenMatch && specMatch;
    });
  }, [selectedCategory, lengthFilter, specFilter]);

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <AnnouncementBar />
      <Nav />

      <main id="main">
        {/* Editorial Shop Header */}
        <section className="bg-white border-b border-[#E4E0D6]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A67C52]">
              Brisbane QLD 4121 Inventory · Brand New &amp; Used Options · All Prices Inc. 10% GST
            </div>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#141C18]">
              Shipping Containers for Sale — All Models &amp; Builds
            </h1>
            <p className="mt-3 text-base text-[#4A544F] max-w-2xl leading-relaxed">
              Toggle between Brand New (Single Trip) and Used (Cargo Worthy) directly on any
              container card. Add one or multiple container types to your Quote Cart for instant
              delivered pricing to your Australian postcode.
            </p>
          </div>
        </section>

        {/* Filter Bar + Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
          <div className="space-y-4 border-b border-[#E4E0D6] pb-6">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-[#141C18] text-white'
                    : 'bg-white border border-[#E4E0D6] text-[#4A544F] hover:border-[#141C18]'
                }`}
              >
                All ({PRODUCTS.length})
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                    selectedCategory === cat.slug
                      ? 'bg-[#141C18] text-white'
                      : 'bg-white border border-[#E4E0D6] text-[#4A544F] hover:border-[#141C18]'
                  }`}
                >
                  {cat.shortTitle}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="uppercase tracking-[0.14em] text-[#787F7A] font-semibold">
                  Length:
                </span>
                {['all', '10', '20', '40'].map((len) => (
                  <button
                    key={len}
                    type="button"
                    onClick={() => setLengthFilter(len)}
                    className={`px-3 py-1.5 font-mono uppercase transition-colors cursor-pointer ${
                      lengthFilter === len
                        ? 'bg-[#A67C52] text-white font-semibold'
                        : 'bg-white border border-[#E4E0D6] text-[#4A544F] hover:border-[#141C18]'
                    }`}
                  >
                    {len === 'all' ? 'Any' : `${len}ft`}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="uppercase tracking-[0.14em] text-[#787F7A] font-semibold">
                  Spec:
                </span>
                {[
                  { id: 'all', label: 'All Builds' },
                  { id: 'high-cube', label: 'High Cube (2.90m)' },
                  { id: 'used-available', label: 'Used Available' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setSpecFilter(opt.id as 'all' | 'high-cube' | 'used-available')
                    }
                    className={`px-3 py-1.5 uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                      specFilter === opt.id
                        ? 'bg-[#141C18] text-white font-semibold'
                        : 'bg-white border border-[#E4E0D6] text-[#4A544F] hover:border-[#141C18]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white border border-[#E4E0D6] p-12 text-center space-y-3">
              <p className="font-display text-2xl text-[#141C18]">
                No containers match those exact filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setLengthFilter('all');
                  setSpecFilter('all');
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

          {/* Custom Modification Callout */}
          <div className="bg-[#141C18] text-white p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C89D6C]">
                Bespoke Brisbane Fabrication
              </div>
              <h2 className="mt-1 font-display text-3xl font-semibold">
                Need Custom Doors, Insulation or Fit-Outs?
              </h2>
              <p className="mt-2 text-sm text-[#C9C5B9] max-w-xl">
                Design your own modified Standard or High Cube container (New or Used shell) with
                our interactive specification builder for an engineered Brisbane quote.
              </p>
            </div>
            <Link
              href="/shop/site-offices-modifications/#custom-builder"
              className="shrink-0 inline-flex items-center justify-center bg-[#A67C52] hover:bg-[#B88B5E] text-white text-xs font-semibold uppercase tracking-[0.16em] px-7 py-4 transition-colors"
            >
              Open Custom Studio &rarr;
            </Link>
          </div>
        </section>
      </main>

      <Footer />
      <ChatHub />
    </div>
  );
}
