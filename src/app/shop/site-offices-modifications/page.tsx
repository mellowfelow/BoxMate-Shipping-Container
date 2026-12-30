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
  title: 'Site Offices & Custom Modified Shipping Containers Australia',
  description:
    'Architectural 20ft & 40ft container site offices, custom office layouts, and bespoke shipping container modifications engineered in Brisbane QLD 4121. Upload your floor plan or enter custom dimensions online.',
  alternates: {
    canonical: `https://${SITE.domain}/shop/site-offices-modifications/`,
  },
};

export default function SiteOfficesModificationsPage() {
  const officeProducts = PRODUCTS.filter(
    (p) => p.category === 'site-offices-modifications' || p.slug.includes('side-opening')
  );

  const breadcrumbs = [
    { name: 'Home', url: `https://${SITE.domain}/` },
    { name: 'Shop', url: `https://${SITE.domain}/shop/` },
    {
      name: 'Site Offices & Custom Modifications',
      url: `https://${SITE.domain}/shop/site-offices-modifications/`,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <JsonLd data={getBreadcrumbJsonLd(breadcrumbs)} />

      <AnnouncementBar />
      <Nav />

      <main id="main">
        <section className="bg-[#141C18] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="flex items-center gap-2 text-xs text-[#A9A599]">
                <Link href="/" className="hover:text-white">Home</Link>
                <span>/</span>
                <Link href="/shop/" className="hover:text-white">Shop</Link>
                <span>/</span>
                <span className="text-[#C89D6C]">Offices &amp; Custom Builds</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight">
                Site Offices &amp; Bespoke Modifications
              </h1>

              <p className="text-base text-[#D3CFC3] leading-relaxed">
                Turnkey insulated commercial site offices ready to plug in on delivery—or specify
                your exact office dimensions, workstations, boardrooms, and upload your floor plan
                directly below.
              </p>

              <div className="pt-2">
                <a
                  href="#custom-builder"
                  className="inline-flex items-center gap-2 bg-[#A67C52] hover:bg-[#B88B5E] text-white text-xs font-semibold uppercase tracking-[0.16em] px-6 py-3.5 transition-colors"
                >
                  <span>Specify Custom Office Plans &amp; Dimensions &darr;</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] w-full overflow-hidden border border-white/15">
                <SmartImage
                  src="/images/site-office-container.jpg"
                  alt="Architectural matte eucalyptus shipping container site office conversion"
                  priority
                />
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
          <div>
            <div className="mb-8">
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
                Ready-to-Order Commercial Units
              </div>
              <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#141C18]">
                Turnkey Site Offices &amp; Specialized Access
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
              {officeProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>

          <CustomPlanStudio defaultMode="office" sectionId="custom-builder" />
        </section>
      </main>

      <Footer />
      <ChatHub />
    </div>
  );
}
