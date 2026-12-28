'use client';

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

export default function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="bg-[#FAF9F5] border border-[#E4E0D6] p-4 flex items-center justify-between gap-4">
      <div className="min-w-0">
        <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#787F7A]">
          {label}
        </div>
        <div className="font-mono text-sm sm:text-base font-semibold text-[#141C18] mt-0.5 break-all">
          {value}
        </div>
      </div>

      <button
        type="button"
        onClick={handleCopy}
        className={`shrink-0 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] px-3.5 py-2 transition-colors cursor-pointer ${
          copied
            ? 'bg-[#2E593F] text-white'
            : 'bg-[#141C18] hover:bg-[#A67C52] text-white'
        }`}
      >
        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        <span>{copied ? 'Copied' : 'Copy'}</span>
      </button>
    </div>
  );
}
