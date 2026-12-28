'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Trash2, Loader2, ArrowUpRight } from 'lucide-react';
import { useAdminPasscode } from '@/components/admin/AdminPasscodeContext';
import StatusBadge from '@/components/admin/StatusBadge';
import type { Enquiry } from '@/lib/enquiryStore';

export default function AdminEnquiriesPage() {
  const { passcode } = useAdminPasscode();
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!passcode) return;
    fetch('/api/admin/enquiries', { headers: { 'X-Admin-Passcode': passcode } })
      .then((res) => res.json())
      .then((json) => setEnquiries(json.enquiries || []))
      .finally(() => setLoading(false));
  }, [passcode]);

  const handleDelete = async (id: string) => {
    if (!passcode) return;
    await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { 'X-Admin-Passcode': passcode },
    });
    setEnquiries((prev) => prev.filter((e) => e.id !== id));
  };

  const filtered = enquiries.filter((e) => {
    if (filter === 'all') return true;
    if (filter === 'new' || filter === 'replied') return e.status === filter;
    return e.type === filter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
            Contact, Wholesale &amp; Custom Fabrication Desk
          </div>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#141C18]">
            Enquiries ({filtered.length})
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {['all', 'new', 'replied', 'contact', 'wholesale'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer ${
                filter === f
                  ? 'bg-[#141C18] text-white'
                  : 'bg-white border border-[#E4E0D6] text-[#4A544F] hover:border-[#141C18]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#A67C52]" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#E4E0D6] p-12 text-center text-sm text-[#5E6762]">
          No enquiries match this filter.
        </div>
      ) : (
        <div className="bg-white border border-[#E4E0D6] divide-y divide-[#EFECE4]">
          {filtered.map((enq) => (
            <div
              key={enq.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF9F5]"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="font-mono text-xs font-semibold text-[#A67C52]">#{enq.id}</span>
                  <span className="font-semibold text-sm text-[#141C18]">{enq.name}</span>
                  <StatusBadge status={enq.status} />
                </div>
                <div className="text-xs font-medium text-[#353D39]">{enq.subject}</div>
                <div className="text-xs text-[#6B736E] truncate max-w-2xl">{enq.message}</div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href={`/admin/enquiries/${enq.id}/`}
                  className="inline-flex items-center gap-1 bg-[#141C18] hover:bg-[#A67C52] text-white text-[10px] font-semibold uppercase tracking-[0.14em] px-3.5 py-2 transition-colors"
                >
                  <span>Open</span>
                  <ArrowUpRight className="w-3 h-3" />
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(enq.id)}
                  className="p-2 text-[#787F7A] hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
