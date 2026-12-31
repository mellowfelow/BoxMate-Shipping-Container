import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Snowflake,
  Truck,
  Warehouse,
  Wrench,
} from 'lucide-react';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ChatHub from '@/components/ChatHub';
import JsonLd, { getBreadcrumbJsonLd } from '@/components/JsonLd';
import { SITE, CONTACT } from '@/config/site';

export const metadata: Metadata = {
  title: 'Shipping Container Hire & Rental Australia | Box Mate',
  description:
    'Hire shipping containers Australia-wide. Short and long-term rental for storage, construction and events. Standard, refrigerated and modified containers. Get a free hire quote today.',
  alternates: {
    canonical: `https://${SITE.domain}/hire/`,
  },
};

const hireTypes = [
  {
    icon: Warehouse,
    title: 'Standard Container Hire',
    sizes: '10ft, 20ft & 40ft',
    description:
      'General purpose shipping containers for on-site storage, construction laydown areas and temporary warehousing. Weatherproof, secure and lockable.',
    uses: ['Construction sites', 'Renovation storage', 'Event storage', 'Temporary warehousing'],
  },
  {
    icon: Snowflake,
    title: 'Refrigerated Container Hire',
    sizes: '20ft & 40ft',
    description:
      'Temperature-controlled reefer containers for cold chain storage, food service, pharmaceutical storage and event catering. Operational from -30 to +30 degrees Celsius.',
    uses: ['Food & beverage events', 'Pharmaceutical storage', 'Cold chain logistics', 'Seasonal demand'],
  },
  {
    icon: Wrench,
    title: 'Modified Container Hire',
    sizes: '20ft & 40ft',
    description:
      'Custom-modified containers including site offices, workshops, ablution blocks and pop-up retail. Fitted with power, lighting and climate control.',
    uses: ['Site offices', 'Pop-up retail', 'Workshops', 'Ablution blocks'],
  },
];

const terms = [
  {
    icon: Clock,
    title: 'Short-Term Hire',
    period: '1 week - 6 months',
    description:
      'Ideal for events, renovations and seasonal demand. Flexible weekly and monthly rates with delivery and pickup included in your quote.',
  },
  {
    icon: Calendar,
    title: 'Long-Term Hire',
    period: '6 months - 5 years',
    description:
      'Reduced monthly rates for extended hire periods. Perfect for construction projects, ongoing storage needs and semi-permanent installations.',
  },
];

export default function HirePage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <JsonLd
        data={getBreadcrumbJsonLd([
          { name: 'Home', url: `https://${SITE.domain}/` },
          { name: 'Container Hire', url: `https://${SITE.domain}/hire/` },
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
              <span className="text-[#A67C52] font-medium">Container Hire</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#141C18]">
              Shipping Container Hire &amp; Rental
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#4A544F] max-w-3xl leading-relaxed">
              Hire shipping containers for storage, construction, events and more. We offer short-term
              and long-term container rental across Australia with standard, refrigerated and modified
              units available. All containers delivered to your site and picked up when you are done.
            </p>

            <div className="mt-8 flex flex-wrap gap-6 text-sm text-[#4A544F]">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#A67C52]" />
                <span>Delivery &amp; pickup included</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#A67C52]" />
                <span>Australia-wide hire</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#A67C52]" />
                <span>Flexible hire terms</span>
              </div>
            </div>
          </div>
        </section>

        {/* Container Types for Hire */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="text-center mb-14">
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A67C52] mb-3">
              Containers for Hire
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold">
              What You Can Hire
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {hireTypes.map((type) => (
              <div key={type.title} className="bg-white border border-[#E4E0D6] p-8">
                <type.icon className="w-8 h-8 text-[#A67C52] mb-4" />
                <h3 className="font-display text-xl font-semibold mb-1">{type.title}</h3>
                <p className="text-xs text-[#A67C52] font-semibold uppercase tracking-[0.1em] mb-3">
                  {type.sizes}
                </p>
                <p className="text-sm text-[#4A544F] leading-relaxed mb-4">{type.description}</p>
                <ul className="space-y-1.5">
                  {type.uses.map((use) => (
                    <li key={use} className="flex items-center gap-2 text-sm text-[#4A544F]">
                      <span className="w-1 h-1 bg-[#A67C52] rounded-full flex-shrink-0" />
                      {use}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Hire Terms */}
        <section className="bg-white border-y border-[#E4E0D6]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
            <div className="text-center mb-14">
              <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A67C52] mb-3">
                Hire Terms
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold">
                Flexible Rental Periods
              </h2>
              <p className="mt-3 text-[#4A544F] max-w-2xl mx-auto">
                Choose the hire period that suits your project. All rates include delivery and pickup.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {terms.map((term) => (
                <div key={term.title} className="bg-[#F7F6F2] p-8">
                  <term.icon className="w-8 h-8 text-[#A67C52] mb-4" />
                  <h3 className="font-display text-xl font-semibold mb-1">{term.title}</h3>
                  <p className="text-xs text-[#A67C52] font-semibold uppercase tracking-[0.1em] mb-3">
                    {term.period}
                  </p>
                  <p className="text-sm text-[#4A544F] leading-relaxed">{term.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Note */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="bg-[#141C18] text-white p-10 sm:p-14 text-center">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold mb-4">
              Get a Container Hire Quote
            </h2>
            <p className="text-[#C4C8C5] max-w-2xl mx-auto mb-4">
              Hire rates depend on container type, size, hire period and delivery location.
              Contact us for a tailored quote for your project.
            </p>
            <p className="text-sm text-[#A67C52] font-semibold mb-8">
              Prefer to buy? Browse our full range of containers for sale.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}
                className="inline-flex items-center justify-center gap-2 bg-[#A67C52] text-white px-8 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] hover:bg-[#8B6842] transition-colors"
              >
                <Phone className="w-4 h-4" />
                {CONTACT.phone}
              </a>
              <Link
                href="/shop/"
                className="inline-flex items-center justify-center gap-2 border border-white/30 text-white px-8 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] hover:bg-white/10 transition-colors"
              >
                Browse Containers for Sale
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <ChatHub />
    </div>
  );
}
