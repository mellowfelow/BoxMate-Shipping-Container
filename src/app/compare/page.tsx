'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ChatHub from '@/components/ChatHub';
import SmartImage from '@/components/SmartImage';
import { Product, PRODUCTS } from '@/config/site';
import { useCart } from '@/components/CartContext';

function formatComparePrice(p: Product): string {
  if (p.conditionOptions.length > 1) {
    return p.conditionOptions
      .map((o) => `${o.shortLabel}: $${o.price.toLocaleString('en-AU')}`)
      .join(' / ');
  }
  return `$${p.price.toLocaleString('en-AU')} AUD`;
}

export default function ComparePage() {
  const { addToCart } = useCart();
  const [selectedIds, setSelectedIds] = useState<string[]>([
    PRODUCTS[0].id,
    PRODUCTS[2]?.id || PRODUCTS[1].id,
    PRODUCTS[4]?.id || PRODUCTS[2].id,
  ]);

  const selectedProducts = PRODUCTS.filter((p) => selectedIds.includes(p.id));

  const toggleProduct = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <AnnouncementBar />
      <Nav />

      <main id="main" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A67C52]">
            Side-by-Side Technical Comparison
          </div>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#141C18]">
            Compare Containers, High Cubes, Homes &amp; Pools
          </h1>
          <p className="mt-2 text-sm text-[#4A544F]">
            Select up to 3 models below to compare Standard vs High Cube heights, New vs Used
            pricing (Inc. GST), and exact ISO dimensions side by side.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRODUCTS.map((p) => {
            const active = selectedIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggleProduct(p.id)}
                className={`px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#141C18] text-white border-[#141C18]'
                    : 'bg-white text-[#4A544F] border-[#E4E0D6] hover:border-[#141C18]'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>

        <div className="bg-white border border-[#E4E0D6] overflow-x-auto p-6">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr>
                <th className="w-44 py-3 pr-4 border-b border-[#E4E0D6] text-xs font-semibold uppercase tracking-[0.14em] text-[#787F7A]">
                  Metric
                </th>
                {selectedProducts.map((p) => (
                  <th key={p.id} className="py-3 px-4 border-b border-[#E4E0D6] align-top">
                    <div className="relative aspect-[4/3] w-full mb-3 bg-[#ECE9E1] overflow-hidden">
                      <SmartImage src={p.images[0]} alt={p.name} />
                    </div>
                    <div className="font-display text-xl font-semibold text-[#141C18]">
                      {p.name}
                    </div>
                    <div className="mt-3 flex gap-1.5">
                      {p.conditionOptions.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => addToCart(p, 1, true, opt.id)}
                          className="flex-1 inline-flex items-center justify-center gap-1 bg-[#141C18] hover:bg-[#A67C52] text-white text-[10px] font-semibold uppercase tracking-[0.12em] py-2.5 px-2 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>
                            {p.conditionOptions.length > 1
                              ? `Add ${opt.shortLabel}`
                              : 'Add to Cart'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE4] text-sm">
              {[
                { label: 'Price (Inc. GST)', val: formatComparePrice },
                {
                  label: 'Conditions Available',
                  val: (p: Product) => p.conditionOptions.map((o) => o.label).join(' · '),
                },
                { label: 'External Dimensions', val: (p: Product) => p.specs.externalDims },
                { label: 'Internal Dimensions', val: (p: Product) => p.specs.internalDims },
                { label: 'Area / Capacity', val: (p: Product) => p.specs.cubicCapacity },
                { label: 'Tare Weight', val: (p: Product) => p.specs.tareWeight },
                { label: 'Construction', val: (p: Product) => p.specs.material },
              ].map((row) => (
                <tr key={row.label}>
                  <td className="py-3.5 pr-4 text-xs font-semibold uppercase tracking-[0.1em] text-[#5E6762]">
                    {row.label}
                  </td>
                  {selectedProducts.map((p) => (
                    <td
                      key={p.id}
                      className="py-3.5 px-4 font-mono text-xs sm:text-sm text-[#141C18]"
                    >
                      {row.val(p)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      <Footer />
      <ChatHub />
    </div>
  );
}
