import Link from 'next/link';
import { Compass, ShieldCheck, Truck, Ruler } from 'lucide-react';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ChatHub from '@/components/ChatHub';
import CustomPlanStudio from '@/components/CustomPlanStudio';
import JsonLd, { getBreadcrumbJsonLd } from '@/components/JsonLd';
import { SITE } from '@/config/site';

export const metadata = {
  title: 'Custom Shipping Container Plans, Dimensions & 3D Studio Australia',
  description:
    'Design your custom shipping container home, architectural studio, or commercial site office in live 2D and interactive 3D. Place windows, sliding glass walls, bi-fold doors, and decks on any side, or upload your own plans for an Australian GST-inclusive quote.',
  alternates: {
    canonical: `https://${SITE.domain}/custom-plans/`,
  },
};

export default function CustomPlansPage() {
  const breadcrumbs = [
    { name: 'Home', url: `https://${SITE.domain}/` },
    { name: 'Custom Plans & 3D Studio', url: `https://${SITE.domain}/custom-plans/` },
  ];

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <JsonLd data={getBreadcrumbJsonLd(breadcrumbs)} />

      <AnnouncementBar />
      <Nav />

      <main id="main">
        {/* Compact, Clean Architectural Header Band — Studio Starts Fast on Mobile */}
        <section className="bg-[#141C18] text-white border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
            <div className="flex items-center gap-2 text-xs text-[#A9A599] mb-3">
              <Link href="/" className="hover:text-white transition-colors">
                Home
              </Link>
              <span>/</span>
              <span className="text-[#C89D6C]">Custom Plans &amp; 3D Studio</span>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C89D6C]">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Easy 3-Step Interactive Designer</span>
                </div>
                <h1 className="font-display text-3xl sm:text-5xl font-semibold leading-[1.08]">
                  Design Your Custom Container in 3D
                </h1>
                <p className="text-sm sm:text-base text-[#D3CFC3] leading-relaxed">
                  Pick a shape, choose your colours, tap any wall to add sliding glass doors or
                  windows, and request a clear GST-inclusive Brisbane build and delivery quote. No
                  design experience needed.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#quote-form"
                  className="inline-flex items-center justify-center min-h-[44px] border border-white/25 hover:border-[#C89D6C] text-white hover:text-[#C89D6C] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
                >
                  Have a Sketch? Upload It &darr;
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Width Interactive 2D/3D Studio & Quote Form */}
        <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-12 space-y-12">
          <CustomPlanStudio
            defaultMode="home"
            variant="studio"
            sectionId="custom-studio"
          />

          {/* Brisbane Drafting, Engineering & Delivery Assurance Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-[#E4E0D6] p-6 space-y-2.5">
              <Ruler className="w-5 h-5 text-[#A67C52]" />
              <h2 className="font-display text-xl font-semibold text-[#141C18]">
                Engineered From Your Exact Brief
              </h2>
              <p className="text-sm text-[#4A544F] leading-relaxed">
                Every module coordinate, wall opening width, exterior finish, and uploaded sketch is
                translated by our Brisbane drafting team into formal structural drawings and
                Australian NCC specifications.
              </p>
            </div>

            <div className="bg-white border border-[#E4E0D6] p-6 space-y-2.5">
              <ShieldCheck className="w-5 h-5 text-[#A67C52]" />
              <h2 className="font-display text-xl font-semibold text-[#141C18]">
                Australian Standards Certified
              </h2>
              <p className="text-sm text-[#4A544F] leading-relaxed">
                All electrical rough-ins comply with AS/NZS 3000, glazing is commercial Australian
                safety glass, and structural steel reinforcements are signed off for cyclonic and
                BAL-rated regions.
              </p>
            </div>

            <div className="bg-white border border-[#E4E0D6] p-6 space-y-2.5">
              <Truck className="w-5 h-5 text-[#A67C52]" />
              <h2 className="font-display text-xl font-semibold text-[#141C18]">
                Nationwide Delivery From QLD 4121
              </h2>
              <p className="text-sm text-[#4A544F] leading-relaxed">
                We coordinate hiab crane, tilt-tray, and multi-module low-loader transport across
                Queensland, New South Wales, Victoria, South Australia, and regional sites with
                transparent GST-inclusive pricing.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <ChatHub />
    </div>
  );
}
