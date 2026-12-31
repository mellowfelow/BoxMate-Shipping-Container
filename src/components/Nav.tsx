'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Menu, X, ShoppingBag, Scale, ArrowRight } from 'lucide-react';
import { SITE, CATEGORIES, PRODUCTS } from '@/config/site';
import { useCart } from './CartContext';
import BrandLogo from './BrandLogo';

interface ShopSubLink {
  label: string;
  href: string;
}

function getCategorySubLinks(categorySlug: string): ShopSubLink[] {
  const directProducts = PRODUCTS.filter((p) => p.category === categorySlug).map((p) => ({
    label: p.name
      .replace(/ Shipping Container$/i, '')
      .replace(/ Container$/i, ''),
    href: `/shop/${p.category}/${p.slug}/`,
  }));

  if (categorySlug === 'container-homes') {
    return [
      ...directProducts,
      {
        label: 'Custom Home 2D/3D Plans',
        href: '/custom-plans/',
      },
    ];
  }

  if (categorySlug === 'site-offices-modifications') {
    return [
      ...directProducts,
      {
        label: 'Custom Office 2D/3D Plans',
        href: '/custom-plans/',
      },
    ];
  }

  if (categorySlug === 'refrigerated-reefers') {
    const hcReefer = PRODUCTS.find(
      (p) => p.slug === '40ft-high-cube-refrigerated-reefer-container'
    );
    return [
      ...directProducts,
      ...(hcReefer
        ? [
            {
              label: '40ft High Cube Reefer',
              href: `/shop/${hcReefer.category}/${hcReefer.slug}/`,
            },
          ]
        : []),
    ];
  }

  if (categorySlug === 'side-opening-specialized') {
    const hcSide = PRODUCTS.find(
      (p) => p.slug === '40ft-high-cube-side-opening-container'
    );
    return [
      ...directProducts,
      ...(hcSide
        ? [
            {
              label: '40ft High Cube Side-Opening',
              href: `/shop/${hcSide.category}/${hcSide.slug}/`,
            },
          ]
        : []),
    ];
  }

  return directProducts;
}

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
  const [mobileExpandedCat, setMobileExpandedCat] = useState<string | null>(null);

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
              <div className="absolute left-1/2 -translate-x-1/2 top-full pt-1 w-[840px] max-w-[94vw] z-50">
                <div className="bg-white border border-[#E4E0D6] shadow-2xl">
                  {/* Top Bar Inside Dropdown */}
                  <div className="px-6 py-3.5 bg-[#FAF9F5] border-b border-[#E4E0D6] flex items-center justify-between gap-4">
                    <Link
                      href="/shop/"
                      onClick={() => setShopOpen(false)}
                      className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#141C18] hover:text-[#A67C52] transition-colors"
                    >
                      <span>All Shipping Containers for Sale ({PRODUCTS.length})</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href="/custom-plans/"
                      onClick={() => setShopOpen(false)}
                      className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A67C52] hover:text-[#141C18] transition-colors"
                    >
                      Custom 2D/3D Plans Studio &rarr;
                    </Link>
                  </div>

                  {/* Categories & Subcategories Grid */}
                  <div className="p-6 grid grid-cols-3 gap-x-7 gap-y-6">
                    {CATEGORIES.map((cat) => {
                      const subLinks = getCategorySubLinks(cat.slug);
                      return (
                        <div key={cat.slug} className="space-y-2">
                          <Link
                            href={`/shop/${cat.slug}/`}
                            onClick={() => setShopOpen(false)}
                            className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#141C18] hover:text-[#A67C52] pb-1.5 border-b border-[#EFECE4] transition-colors"
                          >
                            {cat.name}
                          </Link>
                          <ul className="space-y-1.5 pt-0.5">
                            {subLinks.map((sub) => (
                              <li key={sub.href}>
                                <Link
                                  href={sub.href}
                                  onClick={() => setShopOpen(false)}
                                  className="block text-[13px] text-[#4A544F] hover:text-[#A67C52] transition-colors leading-snug"
                                >
                                  {sub.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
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

      {/* Mobile Menu — Shop (categories + expandable subs), About, Contact, Commercial */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-[#E4E0D6] px-6 py-6 space-y-5 max-h-[82vh] overflow-y-auto">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <Link
                href="/shop/"
                onClick={() => setMobileOpen(false)}
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A67C52] hover:text-[#141C18]"
              >
                Shop
              </Link>
              <Link
                href="/shop/"
                onClick={() => setMobileOpen(false)}
                className="text-xs font-semibold text-[#141C18] hover:text-[#A67C52]"
              >
                View All ({PRODUCTS.length}) &rarr;
              </Link>
            </div>

            <div className="divide-y divide-[#EFECE4] border-y border-[#EFECE4]">
              {CATEGORIES.map((cat) => {
                const subLinks = getCategorySubLinks(cat.slug);
                const isExpanded = mobileExpandedCat === cat.slug;
                return (
                  <div key={cat.slug} className="py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={`/shop/${cat.slug}/`}
                        onClick={() => setMobileOpen(false)}
                        className="text-sm font-medium text-[#141C18] hover:text-[#A67C52]"
                      >
                        {cat.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          setMobileExpandedCat(isExpanded ? null : cat.slug)
                        }
                        aria-label={`Toggle ${cat.name} subcategories`}
                        className="p-1 text-[#5E6762] hover:text-[#141C18] cursor-pointer"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            isExpanded ? 'rotate-180 text-[#A67C52]' : ''
                          }`}
                        />
                      </button>
                    </div>
                    {isExpanded && (
                      <div className="mt-2 pl-3 border-l border-[#E4E0D6] space-y-1.5">
                        {subLinks.map((sub) => (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            onClick={() => setMobileOpen(false)}
                            className="block text-xs text-[#4A544F] hover:text-[#A67C52] py-0.5"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3.5 pt-1">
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
