import { notFound } from 'next/navigation';
import Link from 'next/link';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ChatHub from '@/components/ChatHub';
import SmartImage from '@/components/SmartImage';
import { BLOG_POSTS, SITE } from '@/config/site';

export async function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return { title: 'Article Not Found' };

  return {
    title: post.title,
    description: post.excerpt,
    alternates: {
      canonical: `https://${SITE.domain}/blog/${post.slug}/`,
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) notFound();

  const paragraphs = post.content.split('\n\n');

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <AnnouncementBar />
      <Nav />

      <main id="main" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="flex items-center gap-2 text-xs text-[#787F7A]">
          <Link href="/" className="hover:text-[#141C18]">Home</Link>
          <span>/</span>
          <Link href="/blog/" className="hover:text-[#141C18]">Guides</Link>
        </div>

        <article className="bg-white border border-[#E4E0D6] overflow-hidden">
          <div className="relative aspect-[16/9] w-full bg-[#ECE9E1]">
            <SmartImage src={post.image} alt={post.title} priority />
          </div>

          <div className="p-8 sm:p-12 space-y-6">
            <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#A67C52]">
              {post.date} · {post.readTime}
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#141C18] leading-tight">
              {post.title}
            </h1>

            <div className="space-y-4 text-base text-[#353D39] leading-relaxed pt-4 border-t border-[#EFECE4]">
              {paragraphs.map((block, idx) => {
                if (block.startsWith('### ')) {
                  return (
                    <h2
                      key={idx}
                      className="font-display text-2xl sm:text-3xl font-semibold text-[#141C18] pt-4"
                    >
                      {block.replace(/^###\s+/, '')}
                    </h2>
                  );
                }
                return (
                  <p key={idx} className="whitespace-pre-line">
                    {block.replace(/\*\*/g, '')}
                  </p>
                );
              })}
            </div>
          </div>
        </article>
      </main>

      <Footer />
      <ChatHub />
    </div>
  );
}
