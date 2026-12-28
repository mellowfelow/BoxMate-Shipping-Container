import { notFound } from 'next/navigation';
import Link from 'next/link';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ChatHub from '@/components/ChatHub';
import ProductCard from '@/components/ProductCard';
import JsonLd, { getBreadcrumbJsonLd } from '@/components/JsonLd';
import { CATEGORIES, PRODUCTS, SITE } from '@/config/site';

export async function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cat = CATEGORIES.find((c) => c.slug === category);
  if (!cat) return { title: 'Category Not Found' };

  return {
    title: cat.seoTitle,
    description: cat.seoDescription,
    alternates: {
      canonical: `https://${SITE.domain}/shop/${cat.slug}/`,
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cat = CATEGORIES.find((c) => c.slug === category);

  if (!cat) notFound();

  const catProducts = PRODUCTS.filter((p) => p.category === cat.slug);

  const breadcrumbs = [
    { name: 'Home', url: `https://${SITE.domain}/` },
    { name: 'Shop', url: `https://${SITE.domain}/shop/` },
    { name: cat.name, url: `https://${SITE.domain}/shop/${cat.slug}/` },
  ];

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <JsonLd data={getBreadcrumbJsonLd(breadcrumbs)} />

      <AnnouncementBar />
      <Nav />

      <main id="main">
        <section className="bg-white border-b border-[#E4E0D6]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
            <div className="flex items-center gap-2 text-xs text-[#787F7A] mb-4">
              <Link href="/" className="hover:text-[#141C18]">Home</Link>
              <span>/</span>
              <Link href="/shop/" className="hover:text-[#141C18]">Shop</Link>
              <span>/</span>
              <span className="text-[#A67C52] font-medium">{cat.name}</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#141C18]">
              {cat.name}
            </h1>
            <p className="mt-3 text-base text-[#4A544F] max-w-2xl leading-relaxed">
              {cat.description} All prices include 10% Australian GST with automated postcode
              delivery calculation from Brisbane QLD 4121.
            </p>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {catProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
      <ChatHub />
    </div>
  );
}
