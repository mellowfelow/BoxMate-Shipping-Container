import { notFound } from 'next/navigation';
import Link from 'next/link';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ChatHub from '@/components/ChatHub';
import JsonLd, { getProductJsonLd, getBreadcrumbJsonLd } from '@/components/JsonLd';
import ProductDetailClient from '@/components/ProductDetailClient';
import { PRODUCTS, CATEGORIES, SITE } from '@/config/site';

export async function generateStaticParams() {
  return PRODUCTS.map((p) => ({
    category: p.category,
    slug: p.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { slug } = await params;
  const prod = PRODUCTS.find((p) => p.slug === slug);
  if (!prod) return { title: 'Container Not Found' };

  const cat = CATEGORIES.find((c) => c.slug === prod.category);
  const priceStr = `$${prod.price.toLocaleString('en-AU')} AUD Inc. GST`;

  return {
    title: `${prod.name} (${priceStr}) — Full Specs & Delivery`,
    description: `${prod.shortDescription} Price: ${priceStr}. External dimensions: ${prod.specs.externalDims}. Nationwide delivery from Brisbane QLD 4121.`,
    keywords: [
      'shipping containers for sale',
      'shipping containers for sale australia',
      prod.name.toLowerCase(),
      `${prod.size.toLowerCase()} shipping container for sale`,
      cat ? `${cat.name.toLowerCase()} australia` : 'shipping containers australia',
      'buy shipping containers brisbane qld',
    ],
    alternates: {
      canonical: `https://${SITE.domain}/shop/${prod.category}/${prod.slug}/`,
    },
    openGraph: {
      title: `${prod.name} — ${priceStr} | ${SITE.name}`,
      description: prod.shortDescription,
      type: 'website',
      images: [{ url: prod.images[0], alt: prod.name }],
      url: `https://${SITE.domain}/shop/${prod.category}/${prod.slug}/`,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${prod.name} — ${priceStr}`,
      description: prod.shortDescription,
      images: [prod.images[0]],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { slug } = await params;
  const prod = PRODUCTS.find((p) => p.slug === slug);

  if (!prod) notFound();

  const cat = CATEGORIES.find((c) => c.slug === prod.category);

  const breadcrumbs = [
    { name: 'Home', url: `https://${SITE.domain}/` },
    { name: 'Shop Containers', url: `https://${SITE.domain}/shop/` },
    { name: cat?.name || 'Category', url: `https://${SITE.domain}/shop/${prod.category}/` },
    { name: prod.name, url: `https://${SITE.domain}/shop/${prod.category}/${prod.slug}/` },
  ];

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <JsonLd data={getProductJsonLd(prod)} />
      <JsonLd data={getBreadcrumbJsonLd(breadcrumbs)} />

      <AnnouncementBar />
      <Nav />

      <main id="main">
        {/* Clean Architectural Breadcrumb Bar */}
        <div className="bg-white border-b border-[#E4E0D6] py-3.5 px-4 sm:px-6 lg:px-8 text-xs text-[#6B736E]">
          <div className="max-w-7xl mx-auto flex items-center gap-2 flex-wrap">
            <Link href="/" className="hover:text-[#141C18]">Home</Link>
            <span>/</span>
            <Link href="/shop/" className="hover:text-[#141C18]">Shop</Link>
            <span>/</span>
            <Link href={`/shop/${prod.category}/`} className="hover:text-[#141C18]">
              {cat?.name}
            </Link>
            <span>/</span>
            <span className="text-[#141C18] font-semibold truncate">{prod.name}</span>
          </div>
        </div>

        <section className="py-12 lg:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ProductDetailClient product={prod} categoryName={cat?.name} />
        </section>
      </main>

      <Footer />
      <ChatHub />
    </div>
  );
}
