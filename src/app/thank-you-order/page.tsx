import Link from 'next/link';
import { CheckCircle2, Mail, ArrowRight } from 'lucide-react';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import { SITE } from '@/config/site';

export const metadata = {
  title: 'Quote Confirmation',
  robots: { index: false, follow: true },
};

export default async function ThankYouOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <AnnouncementBar />
      <Nav />

      <main id="main" className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-white border border-[#E4E0D6] p-8 sm:p-12 text-center space-y-6">
          <CheckCircle2 className="w-12 h-12 text-[#2E593F] mx-auto" />

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A67C52]">
              Quote Request Confirmed {ref ? `· #${ref}` : ''}
            </div>
            <h1 className="mt-2 font-display text-4xl font-semibold text-[#141C18]">
              Thank You — Your Delivered Quote Is on Its Way
            </h1>
          </div>

          <p className="text-sm text-[#4A544F] leading-relaxed">
            Our Brisbane QLD 4121 quoting system has calculated your selected container(s),
            applicable 10% Australian GST, and location-based delivery rate. Please watch your
            inbox for your formal quote email and follow-up payment-details instructions from{' '}
            <strong>{SITE.name}</strong>.
          </p>

          <div className="bg-[#FAF9F5] border border-[#E4E0D6] p-5 text-left flex items-start gap-3 text-sm text-[#353D39]">
            <Mail className="w-5 h-5 text-[#A67C52] shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#141C18]">Next Step:</strong> Check your email inbox (and
              spam/promotions folder if needed) for your itemised delivered quote and subsequent
              payment-details email once our Brisbane yard confirms your dispatch slot.
            </div>
          </div>

          <div className="pt-2">
            <Link
              href="/shop/"
              className="inline-flex items-center gap-2 bg-[#141C18] hover:bg-[#A67C52] text-white text-xs font-semibold uppercase tracking-[0.16em] px-8 py-4 transition-colors"
            >
              <span>Return to Collection</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
