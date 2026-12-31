import Link from 'next/link';
import { ExternalLink, MapPin, Phone, Mail, ShieldCheck } from 'lucide-react';
import { SITE, CONTACT, CATEGORIES } from '@/config/site';
import BrandLogo from './BrandLogo';

export default function Footer() {
  return (
    <footer className="bg-[#141C18] text-[#D8D4C9] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-8 pb-8 border-b border-white/10">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-4 space-y-3">
            <Link href="/" className="inline-block">
              <BrandLogo variant="dark" />
            </Link>
            <p className="text-xs text-[#B7B2A5] leading-relaxed max-w-sm">
              Direct Australian supplier of ISO shipping containers, container homes, and
              container pools. GST-inclusive pricing with nationwide delivery from Brisbane.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={SITE.abrUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 bg-[#A67C52] hover:bg-[#B88B5E] text-white text-[10px] font-semibold uppercase tracking-[0.12em] px-2 py-0.5 transition-colors"
              >
                <ShieldCheck className="w-3 h-3" />
                <span>Verify ABN</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
              <span className="font-mono text-[11px] text-[#A39E91]">
                {SITE.abn}
              </span>
            </div>
          </div>

          {/* Collections */}
          <div className="lg:col-span-3 space-y-2.5">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
              Collections
            </h3>
            <ul className="space-y-1 text-xs">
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
                    {cat.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-2 space-y-2.5">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
              Company
            </h3>
            <ul className="space-y-1 text-xs">
              <li>
                <Link href="/about/" className="text-[#B7B2A5] hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/wholesale/" className="text-[#B7B2A5] hover:text-white transition-colors">
                  Commercial
                </Link>
              </li>
              <li>
                <Link href="/custom-plans/" className="text-[#B7B2A5] hover:text-white transition-colors">
                  Custom Plans
                </Link>
              </li>
              <li>
                <Link href="/hire/" className="text-[#B7B2A5] hover:text-white transition-colors">
                  Container Hire
                </Link>
              </li>
              <li>
                <Link href="/blog/" className="text-[#B7B2A5] hover:text-white transition-colors">
                  Buyer Guides
                </Link>
              </li>
              <li>
                <Link href="/faq/" className="text-[#B7B2A5] hover:text-white transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/contact/" className="text-[#B7B2A5] hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="col-span-2 lg:col-span-3 space-y-2.5">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
              Brisbane Dispatch
            </h3>
            <ul className="space-y-1.5 text-xs text-[#B7B2A5]">
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#A67C52] shrink-0" />
                <span>{CONTACT.location}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#A67C52] shrink-0" />
                <a href={`tel:${CONTACT.phone.replace(/\s+/g, '')}`} className="hover:text-white">
                  {CONTACT.phone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#A67C52] shrink-0" />
                <a href={`mailto:${CONTACT.email}`} className="hover:text-white break-all">
                  {CONTACT.email}
                </a>
              </li>
            </ul>
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A67C52] pt-2">
              Delivery Areas
            </h3>
            <ul className="space-y-1 text-xs">
              <li><Link href="/shipping-containers-brisbane/" className="text-[#B7B2A5] hover:text-white transition-colors">Brisbane</Link></li>
              <li><Link href="/shipping-containers-sydney/" className="text-[#B7B2A5] hover:text-white transition-colors">Sydney</Link></li>
              <li><Link href="/shipping-containers-melbourne/" className="text-[#B7B2A5] hover:text-white transition-colors">Melbourne</Link></li>
              <li><Link href="/shipping-containers-perth/" className="text-[#B7B2A5] hover:text-white transition-colors">Perth</Link></li>
              <li><Link href="/shipping-containers-adelaide/" className="text-[#B7B2A5] hover:text-white transition-colors">Adelaide</Link></li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#8C877B]">
          <div>
            &copy; {new Date().getFullYear()} {SITE.legalEntity} t/a {SITE.name}
          </div>
          <div className="flex items-center gap-4">
            <span>AUD Inc. GST</span>
            <Link href="/admin/" className="text-[#8C877B] hover:text-[#D8D4C9] transition-colors">
              Staff Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
