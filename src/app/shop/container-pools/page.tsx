import Link from 'next/link';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ChatHub from '@/components/ChatHub';
import SmartImage from '@/components/SmartImage';
import ProductCard from '@/components/ProductCard';
import JsonLd, { getBreadcrumbJsonLd } from '@/components/JsonLd';
import { PRODUCTS, SITE } from '@/config/site';

export const metadata = {
  title: 'Container Pools for Sale Australia | 10ft, 20ft & 40ft | Box Mate',
  description:
    'Buy shipping container swimming pools installed Australia-wide. Plunge, lap and family pools from $14,990 ex GST. Fully fitted with filtration, heating and lighting.',
  alternates: {
    canonical: `https://${SITE.domain}/shop/container-pools/`,
  },
};

export default function ContainerPoolsPage() {
  const pools = PRODUCTS.filter((p) => p.category === 'container-pools');

  const breadcrumbs = [
    { name: 'Home', url: `https://${SITE.domain}/` },
    { name: 'Shop', url: `https://${SITE.domain}/shop/` },
    { name: 'Container Swimming Pools', url: `https://${SITE.domain}/shop/container-pools/` },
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
                <span className="text-[#C89D6C]">Container Pools</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight">
                Architectural Container Swimming Pools
              </h1>

              <p className="text-base text-[#D3CFC3] leading-relaxed">
                Self-contained 10ft plunge, 20ft family, and 40ft resort lap pools crafted from
                reinforced marine Corten steel with pre-plumbed filtration rooms, LED lighting, and
                saltwater or mineral sanitation—delivered ready to swim.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] w-full overflow-hidden border border-white/15">
                <SmartImage
                  src="/images/container-pool.jpg"
                  alt="Luxury matte charcoal shipping container swimming pool with timber lounging deck"
                  priority
                />
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {pools.map((pool) => (
              <ProductCard key={pool.id} product={pool} />
            ))}
          </div>

          <div className="bg-white border border-[#E4E0D6] p-6 sm:p-10">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
              Pool Dimensions &amp; Capacity
            </div>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#141C18] mb-6">
              Compare 10ft, 20ft &amp; 40ft Pool Specifications
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px] text-sm">
                <thead>
                  <tr className="border-b-2 border-[#141C18] text-[11px] uppercase tracking-[0.14em] text-[#5E6762]">
                    <th className="py-3 pr-4">Pool Model</th>
                    <th className="py-3 px-4">External Dimensions</th>
                    <th className="py-3 px-4">Water Capacity</th>
                    <th className="py-3 px-4">Dry Weight</th>
                    <th className="py-3 pl-4 text-right">Price (Inc. GST)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4]">
                  {pools.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FAF9F5]">
                      <td className="py-4 pr-4 font-medium text-[#141C18]">
                        <Link
                          href={`/shop/${p.category}/${p.slug}/`}
                          className="hover:text-[#A67C52]"
                        >
                          {p.name}
                        </Link>
                      </td>
                      <td className="py-4 px-4 font-mono text-xs">{p.specs.externalDims}</td>
                      <td className="py-4 px-4 font-mono">{p.specs.maxPayload}</td>
                      <td className="py-4 px-4 text-[#4A544F]">{p.specs.tareWeight}</td>
                      <td className="py-4 pl-4 text-right font-mono font-semibold tabular-nums">
                        ${p.price.toLocaleString('en-AU')} AUD
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <ChatHub />
    </div>
  );
}
