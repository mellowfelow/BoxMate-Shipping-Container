'use client';

import { MessageCircle } from 'lucide-react';
import { waChatHubLink } from '@/lib/whatsapp';

export default function ChatHub() {
  return (
    <a
      href={waChatHubLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Message Box Mate on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 bg-[#141C18] hover:bg-[#A67C52] text-[#F7F6F2] border border-white/15 shadow-lg px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
    >
      <MessageCircle className="w-4 h-4 text-[#A67C52] group-hover:text-white" />
      <span className="hidden sm:inline">WhatsApp Desk</span>
    </a>
  );
}
