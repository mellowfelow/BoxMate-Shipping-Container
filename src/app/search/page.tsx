'use client';

import { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ChatHub from '@/components/ChatHub';
import ProductCard from '@/components/ProductCard';
import { PRODUCTS } from '@/config/site';

function SearchInner() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS;
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.size.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <main id="main" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="space-y-4">
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A67C52]">
          Catalog Search
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#141C18]">
          Search Containers, Homes &amp; Pools
        </h1>

        <div className="relative max-w-2xl">
          <Search className="w-5 h-5 text-[#787F7A] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 20ft, 40ft, container home, plunge pool, reefer..."
            className="w-full bg-white border border-[#D8D3C6] pl-12 pr-4 py-4 text-sm focus:outline-none focus:border-[#141C18]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {results.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </main>
  );
}

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <AnnouncementBar />
      <Nav />
      <Suspense fallback={<div className="py-20 text-center text-sm text-[#4A544F]">Loading search...</div>}>
        <SearchInner />
      </Suspense>
      <Footer />
      <ChatHub />
    </div>
  );
}
