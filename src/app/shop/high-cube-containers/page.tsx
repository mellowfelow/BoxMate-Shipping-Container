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
  title: '20ft & 40ft High Cube Shipping Containers for Sale Australia (New & Used)',
  description:
    'Extra-tall 2.9m (9ft 6in) 20ft and 40ft High Cube shipping containers, High Cube side-openers, and High Cube reefers. Choose Brand New or Used Cargo Worthy with Brisbane QLD delivery.',
  alternates: {
    canonical: `https://${SITE.domain}/shop/high-cube-containers/`,
  },
};

export default function HighCubeContainersPage() {
  const highCubes = PRODUCTS.filter(
    (p) => p.category === 'high-cube-containers' || p.isHighCube
  );

  const breadcrumbs = [
    { name: 'Home', url: `https://${SITE.domain}/` },
    { name: 'Shop', url: `https://${SITE.domain}/shop/` },
    { name: 'High Cube Containers', url: `https://${SITE.domain}/shop/high-cube-containers/` },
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
                <span className="text-[#C89D6C]">High Cube Containers</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight">
                20ft &amp; 40ft High Cube Containers
              </h1>

              <p className="text-base text-[#D3CFC3] leading-relaxed">
                Standing 2.90m (9ft 6in) tall—305mm higher than standard General Purpose units—our
                High Cube collection delivers superior internal headroom for tall pallet racking,
                machinery, cold-chain airflow, and architectural residential conversions. Select
                Brand New or Used Cargo Worthy on any unit.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] w-full overflow-hidden border border-white/15">
                <SmartImage
                  src="/images/standard-container.jpg"
                  alt="Matte charcoal High Cube Corten steel shipping container"
                  priority
                />
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {highCubes.map((hc) => (
              <ProductCard key={hc.id} product={hc} />
            ))}
          </div>

          {/* Standard vs High Cube Height Comparison */}
          <div className="bg-white border border-[#E4E0D6] p-6 sm:p-10">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
              Dimensional Advantage
            </div>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#141C18] mb-6">
              Standard (2.59m) vs High Cube (2.90m) Specifications
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px] text-sm">
                <thead>
                  <tr className="border-b-2 border-[#141C18] text-[11px] uppercase tracking-[0.14em] text-[#5E6762]">
                    <th className="py-3 pr-4">Model</th>
                    <th className="py-3 px-4">External Height</th>
                    <th className="py-3 px-4">Internal Headroom</th>
                    <th className="py-3 px-4">Volume</th>
                    <th className="py-3 pl-4 text-right">Used / New (Inc. GST)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4]">
                  <tr className="hover:bg-[#FAF9F5]">
                    <td className="py-4 pr-4 font-medium">20ft Standard General Purpose</td>
                    <td className="py-4 px-4 font-mono">2,591 mm</td>
                    <td className="py-4 px-4 font-mono">2,393 mm</td>
                    <td className="py-4 px-4 font-mono">33.2 m³</td>
                    <td className="py-4 pl-4 text-right font-mono">$2,695 / $4,180</td>
                  </tr>
                  <tr className="bg-[#FAF8F3]">
                    <td className="py-4 pr-4 font-semibold text-[#141C18]">20ft High Cube (Extra Tall)</td>
                    <td className="py-4 px-4 font-mono font-semibold text-[#A67C52]">2,896 mm</td>
                    <td className="py-4 px-4 font-mono font-semibold text-[#A67C52]">2,698 mm</td>
                    <td className="py-4 px-4 font-mono font-semibold">37.4 m³ (+13%)</td>
                    <td className="py-4 pl-4 text-right font-mono font-semibold">$3,080 / $4,620</td>
                  </tr>
                  <tr className="hover:bg-[#FAF9F5]">
                    <td className="py-4 pr-4 font-medium">40ft Standard General Purpose</td>
                    <td className="py-4 px-4 font-mono">2,591 mm</td>
                    <td className="py-4 px-4 font-mono">2,393 mm</td>
                    <td className="py-4 px-4 font-mono">67.7 m³</td>
                    <td className="py-4 pl-4 text-right font-mono">$3,410 / $5,940</td>
                  </tr>
                  <tr className="bg-[#FAF8F3]">
                    <td className="py-4 pr-4 font-semibold text-[#141C18]">40ft High Cube (Extra Tall)</td>
                    <td className="py-4 px-4 font-mono font-semibold text-[#A67C52]">2,896 mm</td>
                    <td className="py-4 px-4 font-mono font-semibold text-[#A67C52]">2,698 mm</td>
                    <td className="py-4 px-4 font-mono font-semibold">76.4 m³ (+13%)</td>
                    <td className="py-4 pl-4 text-right font-mono font-semibold">$3,630 / $6,490</td>
                  </tr>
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
