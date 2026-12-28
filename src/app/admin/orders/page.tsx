'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Trash2, Loader2, ArrowUpRight } from 'lucide-react';
import { useAdminPasscode } from '@/components/admin/AdminPasscodeContext';
import StatusBadge from '@/components/admin/StatusBadge';
import type { Order } from '@/lib/orderStore';

export default function AdminOrdersPage() {
  const { passcode } = useAdminPasscode();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!passcode) return;
    let active = true;
    fetch('/api/admin/orders', {
      headers: { 'X-Admin-Passcode': passcode },
    })
      .then((res) => res.json())
      .then((data) => {
        if (active) setOrders(data.orders || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [passcode]);

  const handleDelete = async (id: string) => {
    if (!passcode) return;
    await fetch(`/api/admin/orders/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { 'X-Admin-Passcode': passcode },
    });
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
          Automated Quote &amp; Order Ledger
        </div>
        <h1 className="mt-1 font-display text-4xl font-semibold text-[#141C18]">
          Quotes &amp; Orders ({orders.length})
        </h1>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#A67C52]" />
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-[#E4E0D6] p-12 text-center text-sm text-[#5E6762]">
          No container quote requests have been submitted yet.
        </div>
      ) : (
        <div className="bg-white border border-[#E4E0D6] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-[#E4E0D6] bg-[#FAF9F5] text-[11px] uppercase tracking-[0.14em] text-[#5E6762]">
                <th className="py-3.5 px-5">Ref</th>
                <th className="py-3.5 px-4">Client &amp; Location</th>
                <th className="py-3.5 px-4">Containers</th>
                <th className="py-3.5 px-4 text-right">Shipping</th>
                <th className="py-3.5 px-4 text-right">Delivered Total</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE4]">
              {orders.map((ord) => (
                <tr key={ord.id} className="hover:bg-[#FAF9F5]">
                  <td className="py-4 px-5 font-mono font-semibold text-[#141C18]">
                    <Link href={`/admin/orders/${ord.id}/`} className="hover:text-[#A67C52]">
                      #{ord.id}
                    </Link>
                    <div className="text-[10px] font-sans uppercase text-[#787F7A] mt-0.5">
                      {ord.channel}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="font-medium text-[#141C18]">{ord.customer.name}</div>
                    <div className="text-xs text-[#5E6762]">
                      {ord.customer.suburb} {ord.customer.state} {ord.customer.postcode}
                    </div>
                  </td>
                  <td className="py-4 px-4 text-xs text-[#353D39]">
                    {ord.items.map((i, idx) => (
                      <div key={idx}>
                        {i.quantity}× {i.name}
                        {i.conditionLabel ? (
                          <span className="text-[#A67C52] font-medium"> [{i.conditionLabel}]</span>
                        ) : null}
                      </div>
                    ))}
                  </td>
                  <td className="py-4 px-4 text-right font-mono text-xs tabular-nums">
                    {ord.shippingQuote === 0
                      ? 'FREE'
                      : `$${(ord.shippingQuote || 0).toLocaleString('en-AU')}`}
                  </td>
                  <td className="py-4 px-4 text-right font-mono font-semibold tabular-nums">
                    ${(ord.totalIncGst || 0).toLocaleString('en-AU')}
                  </td>
                  <td className="py-4 px-4">
                    <StatusBadge status={ord.status} />
                  </td>
                  <td className="py-4 px-5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/admin/orders/${ord.id}/`}
                        className="inline-flex items-center gap-1 bg-[#141C18] hover:bg-[#A67C52] text-white text-[10px] font-semibold uppercase tracking-[0.14em] px-3 py-1.5 transition-colors"
                      >
                        <span>Manage</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(ord.id)}
                        className="p-1.5 text-[#787F7A] hover:text-red-700 cursor-pointer"
                        title="Delete order"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
