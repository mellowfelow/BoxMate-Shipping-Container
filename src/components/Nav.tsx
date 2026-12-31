'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Menu, X, ShoppingBag, Scale, ArrowRight } from 'lucide-react';
import { SITE, CATEGORIES, PRODUCTS } from '@/config/site';
import { useCart } from './CartContext';
import BrandLogo from './BrandLogo';

export default function Nav({
  cartCount: propCartCount,
  onOpenCart: propOpenCart,
}: {
  cartCount?: number;
  onOpenCart?: () => void;
}) {
  const { totalCount, openCart, compareList, openCompare } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);

  const count = propCartCount !== undefined ? propCartCount : totalCount;
  const handleOpenCart = propOpenCart || openCart;

  return (
    <header className="sticky top-0 z-40 bg-[#F7F6F2]/95 backdrop-blur-md border-b border-[#E4E0D6]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-6">
        {/* Zone 1: Professional Brand Lockup */}
        <Link href="/" aria-label={SITE.name}>
          <BrandLogo variant="light" />
        </Link>

        {/* Zone 2: Primary Navigation — Only Shop (with categories & subs), About, Contact, Commercial */}
        <nav className="hidden lg:flex items-center gap-9" aria-label="Primary Navigation">
          <div
            className="relative"
            onMouseEnter={() => setShopOpen(true)}
            onMouseLeave={() => setShopOpen(false)}
          >
            <Link
              href="/shop/"
              onClick={() => setShopOpen(false)}
              aria-expanded={shopOpen}
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18] hover:text-[#A67C52] transition-colors py-3 whitespace-nowrap"
            >
              <span>Shop</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  shopOpen ? 'rotate-180 text-[#A67C52]' : ''
                }`}
              />
            </Link>

            {shopOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 top-full pt-1 w-[520px] max-w-[94vw] z-50">
                <div className="bg-white border border-[#E4E0D6] shadow-2xl">
                  <div className="px-6 py-3.5 bg-[#FAF9F5] border-b border-[#E4E0D6] flex items-center justify-between gap-4">
                    <Link
                      href="/shop/"
                      onClick={() => setShopOpen(false)}
                      className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#141C18] hover:text-[#A67C52] transition-colors"
                    >
                      <span>All Containers ({PRODUCTS.length})</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href="/custom-plans/"
                      onClick={() => setShopOpen(false)}
                      className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A67C52] hover:text-[#141C18] transition-colors"
                    >
                      Custom Plans &rarr;
                    </Link>
                  </div>

                  <div className="p-5 grid grid-cols-2 gap-x-6 gap-y-1">
                    {CATEGORIES.map((cat) => {
                      const count = PRODUCTS.filter((p) => p.category === cat.slug).length;
                      return (
                        <Link
                          key={cat.slug}
                          href={`/shop/${cat.slug}/`}
                          onClick={() => setShopOpen(false)}
                          className="flex items-center justify-between gap-2 px-3 py-2.5 text-sm text-[#141C18] hover:bg-[#FAF9F5] hover:text-[#A67C52] transition-colors"
                        >
                          <span className="font-medium">{cat.name}</span>
                          <span className="text-[11px] text-[#787F7A] font-mono">{count}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/custom-plans/"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18] hover:text-[#A67C52] transition-colors whitespace-nowrap"
          >
            Custom Plans
          </Link>

          <Link
            href="/about/"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18] hover:text-[#A67C52] transition-colors whitespace-nowrap"
          >
            About
          </Link>

          <Link
            href="/contact/"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18] hover:text-[#A67C52] transition-colors whitespace-nowrap"
          >
            Contact
          </Link>

          <Link
            href="/wholesale/"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18] hover:text-[#A67C52] transition-colors whitespace-nowrap"
          >
            Commercial
          </Link>
        </nav>

        {/* Zone 3: Quote Cart Action */}
        <div className="flex items-center gap-3">
          {compareList.length > 0 && (
            <button
              type="button"
              onClick={openCompare}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#4A544F] hover:text-[#141C18] px-3 py-2.5 border border-[#D8D3C6] transition-colors cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5 text-[#A67C52]" />
              <span>Compare ({compareList.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleOpenCart}
            className="inline-flex items-center gap-1.5 sm:gap-2.5 bg-[#141C18] hover:bg-[#A67C52] text-[#F7F6F2] text-xs font-semibold uppercase tracking-[0.15em] px-3 sm:px-5 py-2.5 sm:py-3 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Quote Cart</span>
            <span className="font-mono text-xs bg-white/15 px-1.5 py-0.5 tabular-nums">
              {count}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 text-[#141C18] hover:text-[#A67C52] cursor-pointer"
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-[#E4E0D6] px-6 py-5 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="space-y-1">
            <div className="flex items-center justify-between pb-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A67C52]">
                Shop
              </span>
              <Link
                href="/shop/"
                onClick={() => setMobileOpen(false)}
                className="text-xs font-semibold text-[#141C18] hover:text-[#A67C52]"
              >
                View All ({PRODUCTS.length}) &rarr;
              </Link>
            </div>

            <div className="divide-y divide-[#EFECE4] border-y border-[#EFECE4]">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/shop/${cat.slug}/`}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between py-3 text-sm font-medium text-[#141C18] hover:text-[#A67C52]"
                >
                  <span>{cat.name}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C9C5B9]" />
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-1 border-t border-[#EFECE4]">
            <Link
              href="/custom-plans/"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-semibold uppercase tracking-[0.14em] text-[#A67C52] hover:text-[#141C18]"
            >
              Custom Plans &amp; 3D Studio
            </Link>
            <Link
              href="/about/"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-semibold uppercase tracking-[0.14em] text-[#141C18] hover:text-[#A67C52]"
            >
              About
            </Link>
            <Link
              href="/contact/"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-semibold uppercase tracking-[0.14em] text-[#141C18] hover:text-[#A67C52]"
            >
              Contact
            </Link>
            <Link
              href="/wholesale/"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-semibold uppercase tracking-[0.14em] text-[#141C18] hover:text-[#A67C52]"
            >
              Commercial
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
