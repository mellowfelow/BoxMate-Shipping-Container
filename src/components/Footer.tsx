import Link from 'next/link';
import { ExternalLink, MapPin, Phone, Mail, ShieldCheck } from 'lucide-react';
import { SITE, CONTACT, CATEGORIES } from '@/config/site';
import BrandLogo from './BrandLogo';

export default function Footer() {
  return (
    <footer className="bg-[#141C18] text-[#D8D4C9] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-14 border-b border-white/10">
          {/* Brand & Australian Entity Credentials */}
          <div className="lg:col-span-5 space-y-5">
            <Link href="/" className="inline-block">
              <BrandLogo variant="dark" subtitle="Architectural Containers · Homes · Pools" />
            </Link>

            <p className="text-sm text-[#B7B2A5] leading-relaxed max-w-md">
              Direct Australian supplier of single-trip and cargo-worthy ISO shipping containers,
              architectural container homes, and turnkey container pools. Transparent GST-inclusive
              pricing with nationwide delivery from Brisbane QLD 4121.
            </p>

            {/* ABN & ABR Verification Block */}
            <div className="bg-white/[0.04] border border-white/10 p-4 space-y-2.5 max-w-md">
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={SITE.abrUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#A67C52] hover:bg-[#B88B5E] text-white text-[10px] font-semibold uppercase tracking-[0.14em] px-2.5 py-1 transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verify on ABR</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <span className="font-mono text-xs text-white font-semibold">
                  ABN {SITE.abn}
                </span>
              </div>
              <div className="text-xs text-[#A39E91]">
                {SITE.legalEntity} · {SITE.abnStatus} · GST {SITE.gstRegistered}
              </div>
            </div>
          </div>

          {/* Collections */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/shop/" className="text-[#D8D4C9] hover:text-white transition-colors">
                  All Containers
                </Link>
              </li>
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/shop/${cat.slug}/`}
                    className="text-[#B7B2A5] hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/about/" className="text-[#B7B2A5] hover:text-white transition-colors">
                  About Us &amp; ABR
                </Link>
              </li>
              <li>
                <Link
                  href="/wholesale/"
                  className="text-[#B7B2A5] hover:text-white transition-colors"
                >
                  Commercial &amp; Fleet
                </Link>
              </li>
              <li>
                <Link
                  href="/shop/site-offices-modifications/#custom-builder"
                  className="text-[#B7B2A5] hover:text-white transition-colors"
                >
                  Custom Modifications
                </Link>
              </li>
              <li>
                <Link href="/blog/" className="text-[#B7B2A5] hover:text-white transition-colors">
                  Buyer Guides
                </Link>
              </li>
              <li>
                <Link href="/faq/" className="text-[#B7B2A5] hover:text-white transition-colors">
                  Delivery &amp; FAQ
                </Link>
              </li>
              <li>
                <Link href="/contact/" className="text-[#B7B2A5] hover:text-white transition-colors">
                  Contact Brisbane Desk
                </Link>
              </li>
            </ul>
          </div>

          {/* Brisbane Dispatch Desk */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
              Brisbane Dispatch
            </h3>
            <ul className="space-y-3 text-sm text-[#B7B2A5]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#A67C52] shrink-0 mt-0.5" />
                <span>{CONTACT.location}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#A67C52] shrink-0" />
                <a href={`tel:${CONTACT.phone.replace(/\s+/g, '')}`} className="hover:text-white">
                  {CONTACT.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#A67C52] shrink-0 mt-0.5" />
                <a href={`mailto:${CONTACT.email}`} className="hover:text-white break-all">
                  {CONTACT.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Row — Zero Agent API Links */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8C877B]">
          <div>
            &copy; {new Date().getFullYear()} {SITE.legalEntity} trading as {SITE.name}. All rights reserved.
          </div>
          <div className="flex items-center gap-5">
            <span>Prices in AUD Inc. 10% GST</span>
            <Link
              href="/admin/"
              className="text-[#8C877B] hover:text-[#D8D4C9] transition-colors"
            >
              Staff Reply Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
