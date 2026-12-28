import Link from 'next/link';
import { ExternalLink, MapPin, ShieldCheck, ArrowRight } from 'lucide-react';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ChatHub from '@/components/ChatHub';
import SmartImage from '@/components/SmartImage';
import { SITE, CONTACT, BRAND } from '@/config/site';

export const metadata = {
  title: 'About Box Mate Shipping Containers | Brisbane QLD 4121',
  description:
    'SHIPPING CONTAINERS PTY LTD (ABN 41 635 891 735) trading as Box Mate Shipping Containers. Australian-owned supplier of containers, container homes, and container pools from Brisbane QLD 4121.',
  alternates: {
    canonical: `https://${SITE.domain}/about/`,
  },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <AnnouncementBar />
      <Nav />

      <main id="main">
        <section className="bg-white border-b border-[#E4E0D6]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A67C52]">
                Australian Private Company · Est. {BRAND.foundingYear}
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#141C18] leading-tight">
                Direct Supply. Transparent Australian Pricing.
              </h1>
              <p className="text-base text-[#4A544F] leading-relaxed">
                <strong>{SITE.name}</strong> operates under registered Australian private company{' '}
                <strong>{SITE.legalEntity}</strong> (ABN {SITE.abn}) from our dispatch hub in{' '}
                <strong>{CONTACT.location}</strong>. We supply new single-trip and inspected
                cargo-worthy containers, architectural container homes, and steel swimming pools
                nationwide.
              </p>

              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={SITE.abrUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#141C18] hover:bg-[#A67C52] text-white text-xs font-semibold uppercase tracking-[0.15em] px-6 py-3.5 transition-colors"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verify ABN {SITE.abn} on ABR</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <Link
                  href="/shop/"
                  className="inline-flex items-center gap-2 border border-[#141C18] text-[#141C18] hover:bg-[#141C18] hover:text-white text-xs font-semibold uppercase tracking-[0.15em] px-6 py-3.5 transition-colors"
                >
                  <span>Browse Inventory</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#E4E0D6]">
                <SmartImage
                  src="/images/hero-container-home.jpg"
                  alt="Architectural Box Mate shipping container home in Australia"
                  priority
                />
              </div>
            </div>
          </div>
        </section>

        {/* Official ABR Registration Record */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
          <div className="bg-white border border-[#E4E0D6] p-8 sm:p-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#EFECE4]">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
                  Australian Business Register Verification
                </div>
                <h2 className="mt-1 font-display text-3xl font-semibold text-[#141C18]">
                  Corporate Credentials
                </h2>
              </div>
              <a
                href={SITE.abrUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#A67C52] hover:bg-[#916A43] text-white text-xs font-semibold uppercase tracking-[0.15em] px-5 py-3 transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Verify on ABR</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-6 text-sm">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#787F7A]">
                  Entity Name
                </div>
                <div className="mt-1 font-semibold text-[#141C18]">{SITE.legalEntity}</div>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#787F7A]">
                  Australian Business Number
                </div>
                <div className="mt-1 font-mono font-semibold text-[#141C18]">{SITE.abn}</div>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#787F7A]">
                  ABN Status
                </div>
                <div className="mt-1 font-medium text-[#2E593F]">{SITE.abnStatus}</div>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#787F7A]">
                  Entity Type
                </div>
                <div className="mt-1 text-[#141C18]">Australian Private Company</div>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#787F7A]">
                  Goods &amp; Services Tax (GST)
                </div>
                <div className="mt-1 text-[#141C18]">{SITE.gstRegistered}</div>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#787F7A]">
                  Main Business Location
                </div>
                <div className="mt-1 inline-flex items-center gap-1.5 text-[#141C18]">
                  <MapPin className="w-4 h-4 text-[#A67C52]" />
                  <span>QLD 4121, Australia</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {BRAND.milestones.map((m, idx) => (
              <div key={m} className="bg-white border border-[#E4E0D6] p-6 space-y-3">
                <div className="font-mono text-xs text-[#A67C52] font-semibold">0{idx + 1}</div>
                <p className="text-sm text-[#353D39] leading-relaxed">{m}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
      <ChatHub />
    </div>
  );
}
