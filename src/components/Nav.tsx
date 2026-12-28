'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Menu, X, ShoppingBag, Scale } from 'lucide-react';
import { SITE, CATEGORIES } from '@/config/site';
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
        {/* Zone 1: Professional Brand Lockup */}
        <Link href="/" aria-label={SITE.name}>
          <BrandLogo variant="light" />
        </Link>

        {/* Zone 2: Single-Line Navigation (Excludes FAQ & Contact; Custom Modifications in Shop dropdown) */}
        <nav className="hidden lg:flex items-center gap-8" aria-label="Primary Navigation">
          <div
            className="relative"
            onMouseEnter={() => setShopOpen(true)}
            onMouseLeave={() => setShopOpen(false)}
          >
            <button
              type="button"
              onClick={() => setShopOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18] hover:text-[#A67C52] transition-colors py-3 cursor-pointer whitespace-nowrap"
            >
              <span>Shop</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {shopOpen && (
              <div className="absolute left-0 top-full pt-1 w-72 z-50">
                <div className="bg-white border border-[#E4E0D6] shadow-xl py-2">
                  <Link
                    href="/shop/"
                    onClick={() => setShopOpen(false)}
                    className="block px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#141C18] hover:bg-[#F7F6F2] hover:text-[#A67C52] border-b border-[#EFECE4]"
                  >
                    All Containers &amp; Builds
                  </Link>
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/shop/${cat.slug}/`}
                      onClick={() => setShopOpen(false)}
                      className="block px-5 py-2.5 hover:bg-[#F7F6F2] transition-colors"
                    >
                      <div className="text-sm font-medium text-[#141C18]">{cat.name}</div>
                    </Link>
                  ))}
                  <Link
                    href="/shop/site-offices-modifications/#custom-builder"
                    onClick={() => setShopOpen(false)}
                    className="block px-5 py-2.5 border-t border-[#EFECE4] hover:bg-[#F7F6F2] transition-colors"
                  >
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A67C52]">
                      Custom Modifications Studio &rarr;
                    </div>
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/shop/high-cube-containers/"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18] hover:text-[#A67C52] transition-colors whitespace-nowrap"
          >
            High Cube
          </Link>

          <Link
            href="/shop/container-homes/"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18] hover:text-[#A67C52] transition-colors whitespace-nowrap"
          >
            Container Homes
          </Link>

          <Link
            href="/shop/container-pools/"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18] hover:text-[#A67C52] transition-colors whitespace-nowrap"
          >
            Container Pools
          </Link>

          <Link
            href="/wholesale/"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18] hover:text-[#A67C52] transition-colors whitespace-nowrap"
          >
            Commercial
          </Link>

          <Link
            href="/about/"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18] hover:text-[#A67C52] transition-colors whitespace-nowrap"
          >
            About
          </Link>
        </nav>

        {/* Zone 3: Single Primary Action */}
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
            className="inline-flex items-center gap-2.5 bg-[#141C18] hover:bg-[#A67C52] text-[#F7F6F2] text-xs font-semibold uppercase tracking-[0.15em] px-5 py-3 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Quote Cart</span>
            <span className="font-mono text-xs bg-white/15 px-1.5 py-0.5 tabular-nums">
              {count}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 text-[#141C18] hover:text-[#A67C52] cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-[#E4E0D6] px-6 py-6 space-y-5">
          <div className="space-y-3">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A67C52]">
              Shop Collections
            </div>
            <Link
              href="/shop/"
              onClick={() => setMobileOpen(false)}
              className="block text-base font-medium text-[#141C18]"
            >
              All Containers
            </Link>
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/shop/${cat.slug}/`}
                onClick={() => setMobileOpen(false)}
                className="block text-sm text-[#4A544F] pl-2"
              >
                {cat.name}
              </Link>
            ))}
            <Link
              href="/shop/site-offices-modifications/#custom-builder"
              onClick={() => setMobileOpen(false)}
              className="block text-sm font-medium text-[#A67C52] pl-2"
            >
              Custom Modifications Studio
            </Link>
          </div>

          <div className="pt-4 border-t border-[#EFECE4] flex flex-col gap-3">
            <Link
              href="/wholesale/"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-semibold uppercase tracking-[0.14em] text-[#141C18]"
            >
              Commercial &amp; Wholesale
            </Link>
            <Link
              href="/about/"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-semibold uppercase tracking-[0.14em] text-[#141C18]"
            >
              About Box Mate
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
