import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ChatHub from '@/components/ChatHub';
import SmartImage from '@/components/SmartImage';
import { BLOG_POSTS, SITE } from '@/config/site';

export const metadata = {
  title: 'Australian Container Pricing, Homes & Delivery Guides',
  description:
    'Expert guides on 2026 Australian shipping container prices, container homes, site delivery preparation, and Brisbane QLD logistics.',
  alternates: {
    canonical: `https://${SITE.domain}/blog/`,
  },
};

export default function BlogIndexPage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <AnnouncementBar />
      <Nav />

      <main id="main">
        <section className="bg-white border-b border-[#E4E0D6]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A67C52]">
              Australian Buyer Journal
            </div>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#141C18]">
              Container Pricing, Homes &amp; Logistics Guides
            </h1>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {BLOG_POSTS.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}/`}
                className="group bg-white border border-[#E4E0D6] hover:border-[#141C18]/50 transition-colors flex flex-col"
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
                    <h2 className="mt-2 font-display text-2xl font-semibold text-[#141C18] group-hover:text-[#A67C52] leading-snug">
                      {post.title}
                    </h2>
                    <p className="mt-2.5 text-sm text-[#4A544F] leading-relaxed">{post.excerpt}</p>
                  </div>
                  <div className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#141C18] group-hover:text-[#A67C52] inline-flex items-center gap-1">
                    <span>Read Article</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
      <ChatHub />
    </div>
  );
}
