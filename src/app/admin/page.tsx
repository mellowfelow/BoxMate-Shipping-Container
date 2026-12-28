'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, MessageSquare, ArrowRight, Loader2, DollarSign, RefreshCw } from 'lucide-react';
import { useAdminPasscode } from '@/components/admin/AdminPasscodeContext';
import StatusBadge from '@/components/admin/StatusBadge';
import type { Order } from '@/lib/orderStore';
import type { Enquiry } from '@/lib/enquiryStore';

export default function AdminDashboardPage() {
  const { passcode } = useAdminPasscode();
  const [orders, setOrders] = useState<Order[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);

  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    if (!passcode) return;
    let active = true;
    const headers = { 'X-Admin-Passcode': passcode };
    Promise.all([
      fetch('/api/admin/orders', { headers }).then((r) => r.json()),
      fetch('/api/admin/enquiries', { headers }).then((r) => r.json()),
    ])
      .then(([ordData, enqData]) => {
        if (!active) return;
        setOrders(ordData.orders || []);
        setEnquiries(enqData.enquiries || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [passcode, refreshTick]);

  const loadData = () => {
    setLoading(true);
    setRefreshTick((t) => t + 1);
  };

  const totalQuoteValue = orders.reduce((sum, o) => sum + (o.totalIncGst || 0), 0);
  const openEnquiries = enquiries.filter((e) => e.status === 'new').length;

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A67C52]">
            Brisbane QLD 4121 Operations Hub
          </div>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#141C18]">
            Reply Portal Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="inline-flex items-center gap-2 border border-[#D8D3C6] bg-white hover:border-[#141C18] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Live Feed</span>
        </button>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-[#E4E0D6] p-6 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-[#787F7A]">
            <span>Quotes &amp; Orders</span>
            <Package className="w-4 h-4 text-[#A67C52]" />
          </div>
          <div className="font-mono text-4xl font-semibold text-[#141C18] tabular-nums">
            {orders.length}
          </div>
          <div className="text-xs text-[#5E6762]">
            Auto-calculated with GST &amp; postcode delivery
          </div>
        </div>

        <div className="bg-white border border-[#E4E0D6] p-6 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-[#787F7A]">
            <span>Pipeline Value (Inc. GST)</span>
            <DollarSign className="w-4 h-4 text-[#A67C52]" />
          </div>
          <div className="font-mono text-4xl font-semibold text-[#141C18] tabular-nums">
            ${totalQuoteValue.toLocaleString('en-AU')}
          </div>
          <div className="text-xs text-[#5E6762]">Total delivered quote volume (AUD)</div>
        </div>

        <div className="bg-white border border-[#E4E0D6] p-6 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-[#787F7A]">
            <span>Open Enquiries</span>
            <MessageSquare className="w-4 h-4 text-[#A67C52]" />
          </div>
          <div className="font-mono text-4xl font-semibold text-[#141C18] tabular-nums">
            {openEnquiries}
          </div>
          <div className="text-xs text-[#5E6762]">
            {enquiries.length} total contact, wholesale &amp; custom briefs
          </div>
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-[#5E6762]">
          <Loader2 className="w-5 h-5 animate-spin text-[#A67C52]" />
          <span>Loading live quotes &amp; enquiries...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Auto-Quotes / Orders */}
          <div className="bg-white border border-[#E4E0D6]">
            <div className="px-6 py-4 border-b border-[#EFECE4] flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#141C18]">
                Recent Quotes &amp; Orders
              </h2>
              <Link
                href="/admin/orders/"
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#A67C52] hover:text-[#141C18]"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#5E6762]">
                No quotes logged yet. Submit a test quote from the Quote Cart to see auto-calculated
                shipping and GST appear here instantly.
              </div>
            ) : (
              <div className="divide-y divide-[#EFECE4]">
                {orders.slice(0, 6).map((ord) => (
                  <Link
                    key={ord.id}
                    href={`/admin/orders/${ord.id}/`}
                    className="block px-6 py-4 hover:bg-[#FAF9F5] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-sm font-semibold text-[#141C18]">
                          #{ord.id}
                        </span>
                        <StatusBadge status={ord.status} />
                      </div>
                      <span className="font-mono text-sm font-semibold text-[#141C18] tabular-nums">
                        ${(ord.totalIncGst || 0).toLocaleString('en-AU')} AUD
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-xs text-[#5E6762]">
                      <span>
                        {ord.customer.name} · {ord.customer.suburb || ord.customer.state}{' '}
                        {ord.customer.postcode}
                      </span>
                      <span>
                        {ord.items.reduce((s, i) => s + i.quantity, 0)} container(s)
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recent Enquiries */}
          <div className="bg-white border border-[#E4E0D6]">
            <div className="px-6 py-4 border-b border-[#EFECE4] flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#141C18]">
                Recent Enquiries &amp; Custom Briefs
              </h2>
              <Link
                href="/admin/enquiries/"
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#A67C52] hover:text-[#141C18]"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {enquiries.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#5E6762]">
                No enquiries logged yet.
              </div>
            ) : (
              <div className="divide-y divide-[#EFECE4]">
                {enquiries.slice(0, 6).map((enq) => (
                  <Link
                    key={enq.id}
                    href={`/admin/enquiries/${enq.id}/`}
                    className="block px-6 py-4 hover:bg-[#FAF9F5] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-sm text-[#141C18] truncate">
                        {enq.name} — {enq.subject || enq.type}
                      </span>
                      <StatusBadge status={enq.status} />
                    </div>
                    <div className="mt-1 text-xs text-[#5E6762] truncate">{enq.message}</div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
