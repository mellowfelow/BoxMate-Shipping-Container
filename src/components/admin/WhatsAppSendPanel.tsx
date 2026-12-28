'use client';

import { useState } from 'react';
import { MessageCircle, Copy, Check } from 'lucide-react';
import { waLinkTo } from '@/lib/whatsapp';

export default function WhatsAppSendPanel({
  customerPhone,
  messageText,
  title = 'WhatsApp Client Panel',
}: {
  customerPhone: string;
  messageText: string;
  title?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="bg-white border border-[#E4E0D6] p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18]">
          <MessageCircle className="w-4 h-4 text-[#1D6B43]" />
          <span>{title}</span>
        </div>
        <span className="font-mono text-xs text-[#6B736E]">{customerPhone || 'No phone'}</span>
      </div>

      <pre className="bg-[#FAF9F5] border border-[#E4E0D6] p-4 text-xs font-mono text-[#353D39] whitespace-pre-wrap max-h-60 overflow-y-auto">
        {messageText}
      </pre>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {customerPhone && (
          <a
            href={waLinkTo(customerPhone, messageText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-[#1D6B43] hover:bg-[#165434] text-white text-xs font-semibold uppercase tracking-[0.14em] py-3 px-4 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Open in WhatsApp</span>
          </a>
        )}
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-2 border border-[#141C18] text-[#141C18] hover:bg-[#141C18] hover:text-white text-xs font-semibold uppercase tracking-[0.14em] py-3 px-4 transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied Text' : 'Copy Message'}</span>
        </button>
      </div>
    </div>
  );
}
