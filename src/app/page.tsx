'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ExternalLink,
  MapPin,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ChatHub from '@/components/ChatHub';
import SmartImage from '@/components/SmartImage';
import ProductCard from '@/components/ProductCard';
import QuoteCalculator from '@/components/QuoteCalculator';
import JsonLd, { getOrganizationJsonLd, getFaqJsonLd } from '@/components/JsonLd';
import {
  SITE,
  CONTACT,
  CATEGORIES,
  PRODUCTS,
  FAQS,
  BLOG_POSTS,
  BRAND,
} from '@/config/site';

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const filteredProducts =
    activeCategory === 'all'
      ? PRODUCTS.filter((p) => p.featured).slice(0, 9)
      : PRODUCTS.filter((p) => p.category === activeCategory);

  const spotlightCategories = CATEGORIES.slice(0, 4);

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <JsonLd data={getOrganizationJsonLd()} />
      <JsonLd data={getFaqJsonLd(FAQS)} />

      <AnnouncementBar />
      <Nav />

      <main id="main">
        {/* 1. LUXURY AUSTRALIAN ARCHITECTURAL HERO */}
        <section className="relative bg-[#141C18] text-[#F7F6F2] overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-5 space-y-7">
                <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C89D6C]">
                  Brisbane QLD 4121 · New, Used, High Cubes, Homes &amp; Pools
                </div>

                <h1 className="font-display text-5xl sm:text-6xl font-semibold text-white leading-[1.06] tracking-tight">
                  Shipping Containers for Sale Across Australia.
                </h1>

                <p className="text-base text-[#D3CFC3] leading-relaxed max-w-md">
                  Direct Australian supply of brand new and used cargo-worthy 10ft, 20ft, 40ft &amp;
                  High Cube shipping containers, architectural container homes, and steel swimming
                  pools—transparently priced Inc. 10% GST with instant postcode delivery quotes.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <Link
                    href="/shop/"
                    className="inline-flex items-center gap-2 bg-[#A67C52] hover:bg-[#B88B5E] text-white text-xs font-semibold uppercase tracking-[0.16em] px-7 py-4 transition-colors"
                  >
                    <span>Explore Collection</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/shop/container-homes/"
                    className="inline-flex items-center gap-2 border border-white/25 hover:border-white text-white text-xs font-semibold uppercase tracking-[0.16em] px-7 py-4 transition-colors"
                  >
                    <span>Container Homes</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>

                {/* Unboxed Authority Metrics */}
                <div className="pt-6 border-t border-white/15 grid grid-cols-3 gap-4 text-xs">
                  <div>
                    <div className="font-mono text-lg font-semibold text-white">Inc. GST</div>
                    <div className="text-[#A9A599] mt-0.5">Every listed price</div>
                  </div>
                  <div>
                    <div className="font-mono text-lg font-semibold text-white">QLD 4121</div>
                    <div className="text-[#A9A599] mt-0.5">Brisbane dispatch hub</div>
                  </div>
                  <div>
                    <div className="font-mono text-lg font-semibold text-white">Est. 2019</div>
                    <div className="text-[#A9A599] mt-0.5">ABN verified Pty Ltd</div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="relative aspect-[16/10] w-full overflow-hidden border border-white/15 bg-[#1D2621]">
                  <SmartImage
                    src="/images/hero-container-home.jpg"
                    alt="Luxury matte charcoal 40ft architectural shipping container home in coastal Australia"
                    priority
                    sizes="(max-width: 1024px) 100vw, 58vw"
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#A9A599]">
                  <span>Featured: 40ft High Cube Architectural Container Home</span>
                  <Link
                    href="/shop/container-homes/40ft-high-cube-one-bedroom-container-home/"
                    className="text-[#C89D6C] hover:text-white inline-flex items-center gap-1"
                  >
                    <span>Inspect Specifications ($42,900 Inc. GST)</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. CURATED COLLECTIONS GRID (INCLUDES CONTAINER HOMES & POOLS) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A67C52]">
                Curated Categories
              </div>
              <h2 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#141C18]">
                Engineered for Australian Living &amp; Industry
              </h2>
            </div>
            <Link
              href="/shop/"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18] hover:text-[#A67C52] transition-colors"
            >
              <span>Browse All {CATEGORIES.length} Categories</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {spotlightCategories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/shop/${cat.slug}/`}
                className="group bg-white border border-[#E4E0D6] hover:border-[#141C18]/50 transition-colors flex flex-col justify-between"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECE9E1]">
                  <SmartImage
                    src={cat.image}
                    alt={cat.name}
                    className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-[#141C18] group-hover:text-[#A67C52] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="mt-2 text-sm text-[#4A544F] leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#EFECE4] inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#141C18] group-hover:text-[#A67C52]">
                    <span>Explore Range</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 3. FEATURED CATALOG WITH 2-BUTTON PRODUCT CARDS & MULTI-CONTAINER CART */}
        <section className="bg-white border-y border-[#E4E0D6] py-20 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A67C52]">
                  Transparent AUD Pricing · Inc. 10% GST
                </div>
                <h2 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#141C18]">
                  New &amp; Used Shipping Containers for Sale
                </h2>
                <p className="mt-2.5 text-sm text-[#4A544F] max-w-2xl">
                  Add two or more different container types to your Quote Cart—our automated system
                  calculates combined Brisbane delivery and emails your complete delivered quote
                  immediately.
                </p>
              </div>
            </div>

            {/* Clean Architectural Filter Bar */}
            <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-[#EFECE4]">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] whitespace-nowrap transition-colors cursor-pointer ${
                  activeCategory === 'all'
                    ? 'bg-[#141C18] text-white'
                    : 'text-[#4A544F] hover:text-[#141C18] bg-[#F7F6F2]'
                }`}
              >
                Featured Range
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setActiveCategory(cat.slug)}
                  className={`px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] whitespace-nowrap transition-colors cursor-pointer ${
                    activeCategory === cat.slug
                      ? 'bg-[#141C18] text-white'
                      : 'text-[#4A544F] hover:text-[#141C18] bg-[#F7F6F2]'
                  }`}
                >
                  {cat.shortTitle}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className="mt-12 text-center">
              <Link
                href="/shop/"
                className="inline-flex items-center gap-2 border border-[#141C18] text-[#141C18] hover:bg-[#141C18] hover:text-white text-xs font-semibold uppercase tracking-[0.16em] px-8 py-4 transition-colors"
              >
                <span>View All {PRODUCTS.length} Containers &amp; Specifications</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* 4. INSTANT MULTI-CONTAINER & POSTCODE SHIPPING ESTIMATOR */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
          <QuoteCalculator />
        </section>

        {/* 5. AUSTRALIAN AUTHORITY & VERIFIED BRISBANE DISPATCH */}
        <section className="bg-[#141C18] text-[#F7F6F2] py-20 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C89D6C]">
                Verified Australian Private Company
              </div>
              <h2 className="font-display text-4xl sm:text-5xl font-semibold text-white leading-tight">
                Direct Brisbane Yard Supply. Zero Middlemen.
              </h2>
              <p className="text-sm sm:text-base text-[#C9C5B9] leading-relaxed">
                Operating as <strong>{SITE.legalEntity}</strong> since {BRAND.foundingYear}, we
                inspect, modify, and dispatch ISO shipping containers, architectural container
                homes, and container pools directly from our {CONTACT.location} logistics hub to
                properties across QLD, NSW, VIC, SA, WA, NT, and TAS.
              </p>

              <ul className="space-y-3 text-sm text-[#D8D4C9] pt-2">
                {BRAND.differentiation.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <span className="w-1.5 h-1.5 bg-[#A67C52] mt-2 shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-4 flex flex-wrap items-center gap-4">
                <a
                  href={SITE.abrUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#A67C52] hover:bg-[#B88B5E] text-white text-xs font-semibold uppercase tracking-[0.15em] px-6 py-3.5 transition-colors"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verify ABN {SITE.abn} on ABR</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <Link
                  href="/about/"
                  className="inline-flex items-center gap-2 border border-white/25 hover:border-white text-white text-xs font-semibold uppercase tracking-[0.15em] px-6 py-3.5 transition-colors"
                >
                  <span>About Our Brisbane Depot</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="bg-white/[0.04] border border-white/10 p-6 space-y-3">
                <MapPin className="w-5 h-5 text-[#C89D6C]" />
                <h3 className="font-display text-2xl text-white">Brisbane QLD 4121</h3>
                <p className="text-sm text-[#B7B2A5] leading-relaxed">
                  Local tilt-tray delivery from $385 Inc. GST across Brisbane Metro, Logan, and
                  Ipswich, with $595 Gold Coast &amp; Sunshine Coast runs.
                </p>
              </div>

              <div className="bg-white/[0.04] border border-white/10 p-6 space-y-3">
                <Truck className="w-5 h-5 text-[#C89D6C]" />
                <h3 className="font-display text-2xl text-white">Combined Multi-Unit Runs</h3>
                <p className="text-sm text-[#B7B2A5] leading-relaxed">
                  Ordering two 20ft containers or a studio plus storage unit? Our quote engine
                  pairs eligible loads onto one 40ft transport run automatically.
                </p>
              </div>

              <div className="sm:col-span-2 relative aspect-[16/9] border border-white/10 overflow-hidden bg-[#1D2621]">
                <SmartImage
                  src="/images/container-pool.jpg"
                  alt="Luxury matte charcoal shipping container swimming pool in Brisbane courtyard"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 6. COLLAPSIBLE FAQ ACCORDION */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
          <div className="text-center mb-12">
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A67C52]">
              Questions &amp; Logistics
            </div>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#141C18]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="bg-white border border-[#E4E0D6] divide-y divide-[#EFECE4]">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-6 sm:px-8 py-5 text-left flex items-center justify-between gap-4 hover:bg-[#FAF9F5] transition-colors cursor-pointer"
                  >
                    <span className="font-display text-xl sm:text-2xl font-semibold text-[#141C18]">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#A67C52] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 sm:px-8 pb-6 text-sm text-[#4A544F] leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 7. EDITORIAL BUYER GUIDES */}
        <section className="bg-white border-t border-[#E4E0D6] py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A67C52]">
                  Australian Buyer Journal
                </div>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#141C18]">
                  Pricing, Placement &amp; Planning Guides
                </h2>
              </div>
              <Link
                href="/blog/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18] hover:text-[#A67C52]"
              >
                <span>All Articles</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {BLOG_POSTS.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}/`}
                  className="group bg-[#F7F6F2] border border-[#E4E0D6] hover:border-[#141C18]/50 transition-colors flex flex-col"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#ECE9E1]">
                    <SmartImage
                      src={post.image}
                      alt={post.title}
                      className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-[11px] font-mono text-[#787F7A] uppercase tracking-[0.12em]">
                        {post.readTime}
                      </div>
                      <h3 className="mt-2 font-display text-2xl font-semibold text-[#141C18] group-hover:text-[#A67C52] transition-colors leading-snug">
                        {post.title}
                      </h3>
                      <p className="mt-2.5 text-sm text-[#4A544F] leading-relaxed">
                        {post.excerpt}
                      </p>
                    </div>
                    <div className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#141C18] group-hover:text-[#A67C52] inline-flex items-center gap-1">
                      <span>Read Guide</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <ChatHub />
    </div>
  );
}
