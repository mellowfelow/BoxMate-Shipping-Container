import Link from 'next/link';
import { ArrowRight, MapPin, Truck, ShieldCheck, Phone } from 'lucide-react';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ChatHub from '@/components/ChatHub';
import ProductCard from '@/components/ProductCard';
import JsonLd, { getBreadcrumbJsonLd } from '@/components/JsonLd';
import { SITE, CONTACT, PRODUCTS, CATEGORIES } from '@/config/site';

interface LocationPageProps {
  city: string;
  state: string;
  stateShort: string;
  introText: string;
}

export default function LocationPage({ city, state, stateShort, introText }: LocationPageProps) {
  const featured = PRODUCTS.filter((p) => p.featured).slice(0, 8);

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <JsonLd
        data={getBreadcrumbJsonLd([
          { name: 'Home', url: `https://${SITE.domain}/` },
          {
            name: `Shipping Containers ${city}`,
            url: `https://${SITE.domain}/shipping-containers-${city.toLowerCase()}/`,
          },
        ])}
      />

      <AnnouncementBar />
      <Nav />

      <main id="main">
        {/* Hero Header */}
        <section className="bg-white border-b border-[#E4E0D6]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
            <div className="flex items-center gap-2 text-xs text-[#787F7A] mb-4">
              <Link href="/" className="hover:text-[#141C18]">Home</Link>
              <span>/</span>
              <span className="text-[#A67C52] font-medium">
                Shipping Containers {city}
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#141C18]">
              Shipping Containers for Sale {city}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#4A544F] max-w-3xl leading-relaxed">
              {introText}
            </p>

            <div className="mt-8 flex flex-wrap gap-6 text-sm text-[#4A544F]">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#A67C52]" />
                <span>Dispatched from Brisbane QLD 4121</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#A67C52]" />
                <span>Delivery to {city} and {state}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#A67C52]" />
                <span>All prices Inc. GST</span>
              </div>
            </div>
          </div>
        </section>

        {/* Container Types Available */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="text-center mb-12">
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A67C52] mb-3">
              Available in {city}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold">
              New &amp; Used Shipping Containers
            </h2>
            <p className="mt-3 text-[#4A544F] max-w-2xl mx-auto">
              Browse our range of shipping containers available for delivery to {city}, {stateShort} and surrounding areas.
              Standard, high cube, refrigerated, container homes, pools and custom modifications.
            </p>
          </div>

          {/* Category Quick Links */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-14">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/shop/${cat.slug}/`}
                className="group bg-white border border-[#E4E0D6] p-5 hover:border-[#A67C52] transition-colors"
              >
                <span className="text-sm font-semibold text-[#141C18] group-hover:text-[#A67C52] transition-colors">
                  {cat.shortTitle}
                </span>
                <ArrowRight className="w-3.5 h-3.5 mt-2 text-[#787F7A] group-hover:text-[#A67C52] transition-colors" />
              </Link>
            ))}
          </div>

          {/* Featured Products Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="text-center mt-10">
            <Link
              href="/shop/"
              className="inline-flex items-center gap-2 bg-[#141C18] text-white px-8 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] hover:bg-[#A67C52] transition-colors"
            >
              View All Containers
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* Delivery Info */}
        <section className="bg-white border-y border-[#E4E0D6]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold mb-4">
                  Container Delivery to {city}
                </h2>
                <p className="text-[#4A544F] leading-relaxed mb-4">
                  Box Mate delivers new and used shipping containers to {city}, {stateShort} and all surrounding suburbs.
                  Our containers are dispatched from our Brisbane QLD 4121 depot via professional tilt-tray
                  and side-loader transport.
                </p>
                <p className="text-[#4A544F] leading-relaxed mb-6">
                  Delivery rates to {city} are calculated automatically at checkout based on your exact postcode.
                  All containers are inspected and certified before dispatch.
                </p>
                <Link
                  href="/contact/"
                  className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-[#A67C52] hover:text-[#141C18] transition-colors"
                >
                  Get a Delivery Quote
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="bg-[#F7F6F2] p-8 space-y-5">
                <h3 className="font-display text-xl font-semibold">Why Buy from Box Mate?</h3>
                <ul className="space-y-3 text-sm text-[#4A544F]">
                  <li className="flex gap-3">
                    <ShieldCheck className="w-5 h-5 text-[#A67C52] flex-shrink-0 mt-0.5" />
                    <span>All containers inspected and graded before sale</span>
                  </li>
                  <li className="flex gap-3">
                    <Truck className="w-5 h-5 text-[#A67C52] flex-shrink-0 mt-0.5" />
                    <span>Professional tilt-tray and side-loader delivery Australia-wide</span>
                  </li>
                  <li className="flex gap-3">
                    <MapPin className="w-5 h-5 text-[#A67C52] flex-shrink-0 mt-0.5" />
                    <span>Instant postcode-based delivery quotes at checkout</span>
                  </li>
                  <li className="flex gap-3">
                    <Phone className="w-5 h-5 text-[#A67C52] flex-shrink-0 mt-0.5" />
                    <span>Call {CONTACT.phone} for expert advice</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="bg-[#141C18] text-white p-10 sm:p-14 text-center">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold mb-4">
              Need a Shipping Container in {city}?
            </h2>
            <p className="text-[#C4C8C5] max-w-2xl mx-auto mb-8">
              Get a free quote for delivery to {city}, {stateShort}. We supply new and used containers in all sizes
              with competitive pricing and fast dispatch from Brisbane.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/shop/"
                className="inline-flex items-center justify-center gap-2 bg-[#A67C52] text-white px-8 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] hover:bg-[#8B6842] transition-colors"
              >
                Browse Containers
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}
                className="inline-flex items-center justify-center gap-2 border border-white/30 text-white px-8 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] hover:bg-white/10 transition-colors"
              >
                <Phone className="w-4 h-4" />
                {CONTACT.phone}
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <ChatHub />
    </div>
  );
}
