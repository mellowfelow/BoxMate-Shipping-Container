'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Calculator,
  CreditCard,
  Loader2,
  Mail,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { useAdminPasscode } from '@/components/admin/AdminPasscodeContext';
import StatusBadge from '@/components/admin/StatusBadge';
import WhatsAppSendPanel from '@/components/admin/WhatsAppSendPanel';
import { waAdminQuoteMessage } from '@/lib/whatsapp';
import type { Order } from '@/lib/orderStore';

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { passcode } = useAdminPasscode();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [postcodeInput, setPostcodeInput] = useState('');
  const [vehicleInput, setVehicleInput] = useState('tilt-tray');
  const [customShipping, setCustomShipping] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!passcode || !params?.id) return;
    fetch(`/api/admin/orders/${encodeURIComponent(params.id)}`, {
      headers: { 'X-Admin-Passcode': passcode },
    })
      .then((res) => res.json())
      .then((json) => {
        if (json.order) {
          setOrder(json.order);
          setPostcodeInput(json.order.customer.postcode || '');
          setCustomShipping(String(json.order.shippingQuote ?? 0));
        }
      })
      .finally(() => setLoading(false));
  }, [passcode, params?.id]);

  const handleUpdate = async (payload: Record<string, any>, successMsg: string) => {
    if (!passcode || !order) return;
    setSaving(true);
    setNotice('');
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(order.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Passcode': passcode,
        },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.order) {
        setOrder(json.order);
        setCustomShipping(String(json.order.shippingQuote ?? 0));
        setNotice(
          payload.resendAutoQuote
            ? json.emailSent
              ? `${successMsg} — Updated quote emailed to ${json.order.customer.email}.`
              : `${successMsg} — Saved (configure SMTP env vars to send live email).`
            : successMsg
        );
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#A67C52]" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-white border border-[#E4E0D6] p-10 text-center space-y-4">
        <p className="font-display text-2xl">Quote or Order not found.</p>
        <Link href="/admin/orders/" className="text-xs font-semibold uppercase text-[#A67C52]">
          &larr; Back to Orders
        </Link>
      </div>
    );
  }

  const containerSubtotal =
    order.containerSubtotalIncGst ??
    order.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/orders/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#5E6762] hover:text-[#141C18] mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Quotes &amp; Orders</span>
          </Link>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-display text-4xl font-semibold text-[#141C18]">
              Quote #{order.id}
            </h1>
            <StatusBadge status={order.status} />
          </div>
          <p className="text-xs text-[#5E6762] mt-1">
            Submitted via {order.channel.toUpperCase()} on{' '}
            {new Date(order.createdAt).toLocaleString('en-AU')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/admin/send-payment-email/?id=${encodeURIComponent(order.id)}`}
            className="inline-flex items-center gap-2 bg-[#A67C52] hover:bg-[#916A43] text-white text-xs font-semibold uppercase tracking-[0.15em] px-5 py-3.5 transition-colors"
          >
            <CreditCard className="w-4 h-4" />
            <span>Send Payment Details</span>
          </Link>
        </div>
      </div>

      {notice && (
        <div className="bg-[#EEF4F0] border border-[#C5DBC9] text-[#24523A] px-5 py-3.5 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Itemized Auto-Quote & Recalculation Controls */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#E4E0D6] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-[#EFECE4] pb-4">
              <h2 className="font-display text-2xl font-semibold text-[#141C18]">
                Itemised Multi-Container Quote
              </h2>
              <span className="text-xs font-mono text-[#787F7A]">
                {order.items.reduce((s, i) => s + i.quantity, 0)} unit(s)
              </span>
            </div>

            <div className="divide-y divide-[#EFECE4]">
              {order.items.map((item, idx) => (
                <div key={idx} className="py-3.5 flex items-center justify-between gap-4 text-sm">
                  <div>
                    <div className="font-semibold text-[#141C18]">
                      {item.quantity}× {item.name}
                    </div>
                    <div className="text-xs text-[#6B736E] mt-0.5">
                      {[item.conditionLabel, item.size].filter(Boolean).join(' · ')}
                    </div>
                  </div>
                  <div className="font-mono font-semibold text-[#141C18] tabular-nums">
                    ${(item.price * item.quantity).toLocaleString('en-AU')} AUD
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-[#FAF9F5] border border-[#E4E0D6] p-5 space-y-2 text-sm">
              <div className="flex justify-between text-[#4A544F]">
                <span>Containers Subtotal (Inc. GST)</span>
                <span className="font-mono font-semibold tabular-nums">
                  ${containerSubtotal.toLocaleString('en-AU')} AUD
                </span>
              </div>
              {order.discountAmountIncGst && order.discountAmountIncGst > 0 ? (
                <div className="flex justify-between text-[#2E593F]">
                  <span>Digital Settlement Discount (2%)</span>
                  <span className="font-mono font-semibold tabular-nums">
                    -${order.discountAmountIncGst.toLocaleString('en-AU')} AUD
                  </span>
                </div>
              ) : null}
              <div className="flex justify-between text-[#4A544F]">
                <span>Auto-Calculated Shipping ({order.customer.deliveryType})</span>
                <span className="font-mono font-semibold tabular-nums">
                  {order.shippingQuote === 0
                    ? 'FREE ($0)'
                    : `$${order.shippingQuote.toLocaleString('en-AU')} AUD`}
                </span>
              </div>
              {order.shippingBreakdown && (
                <div className="text-xs text-[#6B736E]">{order.shippingBreakdown}</div>
              )}
              <div className="flex justify-between text-xs text-[#6B736E] pt-1">
                <span>Subtotal Ex. GST</span>
                <span className="font-mono tabular-nums">
                  ${order.subtotalExGst.toLocaleString('en-AU')} AUD
                </span>
              </div>
              <div className="flex justify-between text-xs text-[#6B736E]">
                <span>Australian GST (10%) Included</span>
                <span className="font-mono tabular-nums">
                  ${order.gstAmount.toLocaleString('en-AU')} AUD
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-[#D8D3C6]">
                <span className="font-semibold text-[#141C18]">Total Delivered Payable</span>
                <span className="font-mono text-2xl font-semibold text-[#141C18] tabular-nums">
                  ${order.totalIncGst.toLocaleString('en-AU')} AUD
                </span>
              </div>
            </div>
          </div>

          {/* Reply Portal Auto-Quote Shipping Recalculator & Resend */}
          <div className="bg-white border border-[#E4E0D6] p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#A67C52]">
              <Calculator className="w-4 h-4" />
              <span>Recalculate Delivery &amp; Auto-Send Updated Quote</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5E6762] mb-1">
                  Client Postcode
                </label>
                <input
                  type="text"
                  maxLength={4}
                  value={postcodeInput}
                  onChange={(e) => setPostcodeInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5E6762] mb-1">
                  Transport Vehicle
                </label>
                <select
                  value={vehicleInput}
                  onChange={(e) => setVehicleInput(e.target.value)}
                  className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm"
                >
                  <option value="tilt-tray">Tilt-Tray</option>
                  <option value="side-loader">Side-Loader</option>
                  <option value="crane-truck">Crane / Hiab</option>
                  <option value="depot-pickup">Depot Pickup ($0)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  handleUpdate(
                    {
                      recalculate: true,
                      postcode: postcodeInput,
                      deliveryVehicle: vehicleInput,
                      resendAutoQuote: true,
                    },
                    'Shipping recalculated from Brisbane QLD 4121'
                  )
                }
                className="inline-flex items-center gap-2 bg-[#141C18] hover:bg-[#A67C52] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.14em] px-5 py-3 transition-colors cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                <span>Recalculate &amp; Email Updated Full Quote</span>
              </button>
            </div>

            <div className="pt-4 border-t border-[#EFECE4] flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1">
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5E6762] mb-1">
                  Manual Custom Shipping Override (AUD Inc. GST)
                </label>
                <input
                  type="number"
                  min={0}
                  value={customShipping}
                  onChange={(e) => setCustomShipping(e.target.value)}
                  className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm font-mono"
                />
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  handleUpdate(
                    { shippingQuote: Number(customShipping), resendAutoQuote: true },
                    'Custom shipping rate saved'
                  )
                }
                className="border border-[#141C18] text-[#141C18] hover:bg-[#141C18] hover:text-white text-xs font-semibold uppercase tracking-[0.14em] px-5 py-3 transition-colors cursor-pointer"
              >
                Save &amp; Re-Email Quote
              </button>
            </div>
          </div>
        </div>

        {/* Right: Customer Details, Status Control & WhatsApp Quote Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E4E0D6] p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#141C18]">
              Client &amp; Delivery Destination
            </h2>
            <div className="space-y-2.5 text-sm text-[#353D39]">
              <div>
                <span className="text-xs uppercase text-[#787F7A] block">Name</span>
                <strong>{order.customer.name}</strong>
              </div>
              <div>
                <span className="text-xs uppercase text-[#787F7A] block">Email</span>
                <a href={`mailto:${order.customer.email}`} className="text-[#A67C52] hover:underline">
                  {order.customer.email}
                </a>
              </div>
              <div>
                <span className="text-xs uppercase text-[#787F7A] block">Phone</span>
                <span className="font-mono">{order.customer.phone}</span>
              </div>
              <div>
                <span className="text-xs uppercase text-[#787F7A] block">Site Address</span>
                <div className="flex items-start gap-1.5 mt-0.5">
                  <MapPin className="w-4 h-4 text-[#A67C52] shrink-0 mt-0.5" />
                  <span>
                    {order.customer.address}, {order.customer.suburb} {order.customer.state}{' '}
                    {order.customer.postcode}
                  </span>
                </div>
              </div>
              {order.customer.notes && (
                <div className="pt-2 border-t border-[#EFECE4]">
                  <span className="text-xs uppercase text-[#787F7A] block">Access Notes</span>
                  <p className="mt-0.5 text-xs text-[#4A544F]">{order.customer.notes}</p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#EFECE4]">
              <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                Update Workflow Status
              </label>
              <select
                value={order.status}
                onChange={(e) => handleUpdate({ status: e.target.value }, 'Status updated')}
                className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm"
              >
                <option value="new">New Request</option>
                <option value="quote_sent">Auto-Quote Sent</option>
                <option value="payment_sent">Payment Details Sent</option>
                <option value="payment_confirmed">Payment Confirmed</option>
                <option value="dispatched">Dispatched from Brisbane</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <WhatsAppSendPanel
            title="WhatsApp Delivered Quote Summary"
            customerPhone={order.customer.phone}
            messageText={waAdminQuoteMessage(order)}
          />
        </div>
      </div>
    </div>
  );
}
