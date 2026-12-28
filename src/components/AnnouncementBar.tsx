import { ExternalLink, ShieldCheck } from 'lucide-react';
import { SITE, CONTACT } from '@/config/site';

export default function AnnouncementBar() {
  return (
    <div className="bg-[#141C18] text-[#E6E2D8] border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] tracking-[0.06em]">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <a
            href={SITE.abrUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-[#A67C52] hover:bg-[#B88B5E] text-white font-semibold uppercase tracking-[0.12em] px-2.5 py-0.5 text-[10px] transition-colors"
          >
            <ShieldCheck className="w-3 h-3" />
            <span>Verify on ABR</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
          <span className="font-mono text-[#F7F6F2] font-medium">
            ABN {SITE.abn}
          </span>
          <span className="hidden md:inline text-white/30">|</span>
          <span className="hidden md:inline text-[#C9C5B9]">
            {SITE.legalEntity} · Registered for GST
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-3 text-[#C9C5B9]">
          <span>All Prices Inc. 10% GST</span>
          <span className="text-white/30">·</span>
          <span>Dispatched from {CONTACT.location}</span>
        </div>
      </div>
    </div>
  );
}
