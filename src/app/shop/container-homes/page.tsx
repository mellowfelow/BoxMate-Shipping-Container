import Link from 'next/link';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ChatHub from '@/components/ChatHub';
import SmartImage from '@/components/SmartImage';
import ProductCard from '@/components/ProductCard';
import CustomPlanStudio from '@/components/CustomPlanStudio';
import JsonLd, { getBreadcrumbJsonLd } from '@/components/JsonLd';
import { PRODUCTS, SITE } from '@/config/site';

export const metadata = {
  title: 'Shipping Container Homes for Sale Australia (20ft, 40ft & Custom Plans)',
  description:
    'Architectural 20ft studio container homes, 40ft high-cube residences, expandable 37m²–74m² granny flats, and custom architectural container home builds. GST-inclusive pricing with Brisbane QLD dispatch.',
  alternates: {
    canonical: `https://${SITE.domain}/shop/container-homes/`,
  },
};

export default function ContainerHomesPage() {
  const homes = PRODUCTS.filter((p) => p.category === 'container-homes');

  const breadcrumbs = [
    { name: 'Home', url: `https://${SITE.domain}/` },
    { name: 'Shop', url: `https://${SITE.domain}/shop/` },
    { name: 'Shipping Container Homes', url: `https://${SITE.domain}/shop/container-homes/` },
  ];

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <JsonLd data={getBreadcrumbJsonLd(breadcrumbs)} />

      <AnnouncementBar />
      <Nav />

      <main id="main">
        {/* Architectural Category Hero */}
        <section className="bg-[#141C18] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="flex items-center gap-2 text-xs text-[#A9A599]">
                <Link href="/" className="hover:text-white">Home</Link>
                <span>/</span>
                <Link href="/shop/" className="hover:text-white">Shop</Link>
                <span>/</span>
                <span className="text-[#C89D6C]">Container Homes</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight">
                Architectural Shipping Container Homes
              </h1>

              <p className="text-base text-[#D3CFC3] leading-relaxed">
                From serene 20ft backyard studios to expansive 74m² three-bedroom expandable
                residences—choose a turnkey architectural build or submit your own custom floor
                plan and exact dimensions below.
              </p>

              <div className="pt-2">
                <a
                  href="#custom-plan-studio"
                  className="inline-flex items-center gap-2 bg-[#A67C52] hover:bg-[#B88B5E] text-white text-xs font-semibold uppercase tracking-[0.16em] px-6 py-3.5 transition-colors"
                >
                  <span>Input Custom Home Plans &amp; Dimensions &darr;</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] w-full overflow-hidden border border-white/15">
                <SmartImage
                  src="/images/luxury-container-home.jpg"
                  alt="Modern Australian expandable shipping container home with timber decking"
                  priority
                />
              </div>
            </div>
          </div>
        </section>

        {/* Models Grid, Matrix & Custom Architectural Plans Studio */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {homes.map((home) => (
              <ProductCard key={home.id} product={home} />
            ))}
          </div>

          {/* Floorplan & Sizing Comparison Table */}
          <div className="bg-white border border-[#E4E0D6] p-6 sm:p-10">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
              Model Matrix
            </div>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#141C18] mb-6">
              Compare Container Home Footprints &amp; Pricing
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px] text-sm">
                <thead>
                  <tr className="border-b-2 border-[#141C18] text-[11px] uppercase tracking-[0.14em] text-[#5E6762]">
                    <th className="py-3 pr-4">Model</th>
                    <th className="py-3 px-4">Floor Area</th>
                    <th className="py-3 px-4">External Footprint</th>
                    <th className="py-3 px-4">Lead Time</th>
                    <th className="py-3 pl-4 text-right">Price (Inc. GST)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4]">
                  {homes.map((h) => (
                    <tr key={h.id} className="hover:bg-[#FAF9F5]">
                      <td className="py-4 pr-4 font-medium text-[#141C18]">
                        <Link
                          href={`/shop/${h.category}/${h.slug}/`}
                          className="hover:text-[#A67C52]"
                        >
                          {h.name}
                        </Link>
                      </td>
                      <td className="py-4 px-4 font-mono">{h.specs.cubicCapacity}</td>
                      <td className="py-4 px-4 text-[#4A544F]">{h.size}</td>
                      <td className="py-4 px-4 text-[#4A544F]">{h.leadTime}</td>
                      <td className="py-4 pl-4 text-right font-mono font-semibold tabular-nums">
                        ${h.price.toLocaleString('en-AU')} AUD
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Custom Architectural Home Plans & Dimensions Studio */}
          <CustomPlanStudio defaultMode="home" sectionId="custom-plan-studio" />
        </section>
      </main>

      <Footer />
      <ChatHub />
    </div>
  );
}
