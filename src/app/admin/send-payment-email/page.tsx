'use client';

import { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Send, Loader2, CheckCircle2 } from 'lucide-react';
import { useAdminPasscode } from '@/components/admin/AdminPasscodeContext';
import WhatsAppSendPanel from '@/components/admin/WhatsAppSendPanel';
import { REPLY, SITE } from '@/config/site';
import { parsePaymentDetail, money, paymentMethodParts } from '@/lib/order';
import { waPaymentDetailsMessage } from '@/lib/whatsapp';
import type { Order } from '@/lib/orderStore';

function SendPaymentEmailInner() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('id') || '';
  const { passcode } = useAdminPasscode();

  const [order, setOrder] = useState<Order | null>(null);
  const [methodId, setMethodId] = useState(REPLY.paymentMethods[0].id);
  const [detailText, setDetailText] = useState('');
  const [loading, setLoading] = useState(Boolean(passcode && orderId));
  const [sending, setSending] = useState(false);
  const [resultMsg, setResultMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!passcode || !orderId) return;
    let active = true;
    fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      headers: { 'X-Admin-Passcode': passcode },
    })
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        if (json.order) {
          setOrder(json.order);
          if (json.order.paymentMethod) {
            const exists = REPLY.paymentMethods.some((m) => m.id === json.order.paymentMethod);
            if (exists) setMethodId(json.order.paymentMethod);
          }
          if (json.order.paymentDetails?.rawDetail) {
            setDetailText(json.order.paymentDetails.rawDetail);
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [passcode, orderId]);

  const parsedFields = useMemo(() => parsePaymentDetail(detailText), [detailText]);

  const waMessage = useMemo(() => {
    if (!order) return '';
    const amountStr = money(order.totalIncGst);
    const parts = paymentMethodParts(methodId, amountStr, order.id);
    return waPaymentDetailsMessage({
      orderRef: order.id,
      customerName: order.customer.name,
      amountStr,
      openingText: parts.opening,
      parsedFields,
      closingText: parts.closing,
      copyPageUrl: `https://${SITE.domain}/order/payment-details/?id=${order.id}`,
    });
  }, [order, methodId, parsedFields]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode || !order) return;
    setErrorMsg('');
    setResultMsg('');

    if (!detailText.trim()) {
      setErrorMsg('Paste your real payment details (BSB/Account, PayID, or payment link) first.');
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/admin/send-payment-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Passcode': passcode,
        },
        body: JSON.stringify({
          orderId: order.id,
          methodId,
          detailText: detailText.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.error || 'Failed to dispatch payment details.');
        return;
      }

      setResultMsg(
        json.emailSent
          ? `Payment details email sent to ${order.customer.email} and public copy-page activated.`
          : `Saved to quote & public copy-page activated (set SMTP credentials to deliver live email).`
      );
    } catch {
      setErrorMsg('Network error sending payment details.');
    } finally {
      setSending(false);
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
      <div className="bg-white border border-[#E4E0D6] p-10 text-center space-y-3">
        <p className="font-display text-2xl">Select an order from the Quotes &amp; Orders list first.</p>
        <Link href="/admin/orders/" className="text-xs font-semibold uppercase text-[#A67C52]">
          &larr; Open Orders List
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <Link
          href={`/admin/orders/${order.id}/`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#5E6762] hover:text-[#141C18] mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Quote #{order.id}</span>
        </Link>
        <h1 className="font-display text-4xl font-semibold text-[#141C18]">
          Payment Details Composer — #{order.id}
        </h1>
        <p className="text-sm text-[#4A544F] mt-1">
          Recipient: <strong>{order.customer.name}</strong> ({order.customer.email}) · Total
          Delivered: <strong className="font-mono">{money(order.totalIncGst)}</strong>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSend}
          className="lg:col-span-7 bg-white border border-[#E4E0D6] p-6 sm:p-8 space-y-5"
        >
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
              Settlement Method Template
            </label>
            <select
              value={methodId}
              onChange={(e) => setMethodId(e.target.value)}
              className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm"
            >
              {REPLY.paymentMethods.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
              Paste Real Payment Details (Auto-Split into Click-to-Copy Fields)
            </label>
            <textarea
              rows={6}
              value={detailText}
              onChange={(e) => setDetailText(e.target.value)}
              placeholder={`Account Name: SHIPPING CONTAINERS PTY LTD\nBSB: 064-000\nAccount Number: 1234 5678\nReference: ${order.id}`}
              className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm font-mono focus:outline-none focus:border-[#141C18]"
            />
          </div>

          {parsedFields.length > 0 && (
            <div className="bg-[#FAF9F5] border border-[#E4E0D6] p-4 space-y-2">
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A67C52]">
                Auto-Parsed Customer Copy Fields ({parsedFields.length})
              </div>
              {parsedFields.map((f, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-[#E4E0D6] px-3.5 py-2 flex items-center justify-between gap-4 text-xs"
                >
                  <span className="font-semibold uppercase text-[#6B736E]">{f.label}</span>
                  <span className="font-mono font-semibold text-[#141C18] break-all">
                    {f.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 text-xs">
              {errorMsg}
            </div>
          )}
          {resultMsg && (
            <div className="bg-[#EEF4F0] border border-[#C5DBC9] text-[#24523A] px-4 py-3 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{resultMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={sending}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#141C18] hover:bg-[#A67C52] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.15em] py-4 transition-colors cursor-pointer"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>Send Payment Details Email &amp; Activate Copy Page</span>
          </button>
        </form>

        <div className="lg:col-span-5">
          <WhatsAppSendPanel
            title="WhatsApp Payment Details"
            customerPhone={order.customer.phone}
            messageText={waMessage}
          />
        </div>
      </div>
    </div>
  );
}

export default function SendPaymentEmailPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm">Loading composer...</div>}>
      <SendPaymentEmailInner />
    </Suspense>
  );
}
