import Link from 'next/link';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Commercial Enquiry Received',
  robots: { index: false, follow: true },
};

export default function ThankYouWholesalePage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <AnnouncementBar />
      <Nav />
      <main id="main" className="max-w-2xl mx-auto px-4 py-20">
        <div className="bg-white border border-[#E4E0D6] p-10 text-center space-y-5">
          <CheckCircle2 className="w-12 h-12 text-[#2E593F] mx-auto" />
          <h1 className="font-display text-4xl font-semibold text-[#141C18]">
            Commercial Tender Received
          </h1>
          <p className="text-sm text-[#4A544F] leading-relaxed">
            Our Brisbane commercial supply desk has logged your bulk request and will respond with
            volume GST-inclusive pricing and delivery schedules.
          </p>
          <Link
            href="/shop/"
            className="inline-flex items-center gap-2 bg-[#141C18] hover:bg-[#A67C52] text-white text-xs font-semibold uppercase tracking-[0.15em] px-7 py-3.5 transition-colors"
          >
            <span>Explore Inventory</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
