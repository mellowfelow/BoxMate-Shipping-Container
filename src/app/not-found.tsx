import Link from 'next/link';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Page Not Found',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <AnnouncementBar />
      <Nav />
      <main id="main" className="max-w-2xl mx-auto px-4 py-24 text-center space-y-6">
        <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#A67C52]">Error 404</div>
        <h1 className="font-display text-5xl font-semibold text-[#141C18]">Page Not Found</h1>
        <p className="text-sm text-[#4A544F]">
          The container specification or page you requested could not be located.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            href="/"
            className="bg-[#141C18] hover:bg-[#A67C52] text-white text-xs font-semibold uppercase tracking-[0.16em] px-7 py-3.5 transition-colors"
          >
            Back to Home
          </Link>
          <Link
            href="/shop/"
            className="border border-[#141C18] text-[#141C18] hover:bg-[#141C18] hover:text-white text-xs font-semibold uppercase tracking-[0.16em] px-7 py-3.5 transition-colors"
          >
            Shop Collection
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
