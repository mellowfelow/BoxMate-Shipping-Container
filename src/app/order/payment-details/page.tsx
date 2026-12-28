'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, Upload, MessageCircle, Loader2 } from 'lucide-react';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import CopyField from '@/components/CopyField';
import { waPaymentConfirmationLink } from '@/lib/whatsapp';

interface PaymentDetailsPayload {
  orderRef: string;
  customerName: string;
  status: string;
  totalIncGst: number;
  shippingQuote: number;
  shippingBreakdown: string;
  items: { name: string; quantity: number; price: number }[];
  formattedAmount: string;
  parsedFields: { label: string; value: string }[];
  terms: string[];
}

function PaymentDetailsInner() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');

  const [data, setData] = useState<PaymentDetailsPayload | null>(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState(id ? '' : 'Missing quote or order reference ID.');

  useEffect(() => {
    if (!id) return;
    let active = true;
    fetch(`/api/order/payment-details?id=${encodeURIComponent(id)}`)
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        if (json.error) {
          setError(json.error);
        } else {
          setData(json);
        }
      })
      .catch(() => {
        if (active) setError('Unable to load payment details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="py-24 flex items-center justify-center gap-2 text-sm text-[#4A544F]">
        <Loader2 className="w-5 h-5 animate-spin text-[#A67C52]" />
        <span>Loading verified payment details...</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#141C18]">
          Payment Details Unavailable
        </h1>
        <p className="text-sm text-[#4A544F]">{error || 'Reference not found.'}</p>
        <Link
          href="/shop/"
          className="inline-block bg-[#141C18] text-white text-xs font-semibold uppercase tracking-[0.15em] px-6 py-3"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <main id="main" className="max-w-2xl mx-auto px-4 sm:px-6 py-14 space-y-6">
      <div className="bg-white border border-[#E4E0D6] p-6 sm:p-10 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#EFECE4] pb-6">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
              Verified Settlement Instructions
            </div>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#141C18]">
              Quote #{data.orderRef}
            </h1>
            <p className="mt-1 text-sm text-[#4A544F]">Prepared for {data.customerName}</p>
          </div>
          <ShieldCheck className="w-7 h-7 text-[#A67C52] shrink-0" />
        </div>

        {/* Amount Due Card */}
        <div className="bg-[#141C18] text-white p-6 text-center space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C89D6C]">
            Total Delivered Amount Payable (Inc. 10% GST)
          </div>
          <div className="font-mono text-3xl sm:text-4xl font-semibold tabular-nums">
            {data.formattedAmount}
          </div>
          {data.shippingBreakdown && (
            <div className="text-xs text-[#C9C5B9] pt-1">{data.shippingBreakdown}</div>
          )}
        </div>

        {/* Tap-to-Copy Payment Fields */}
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18]">
            Tap Any Field to Copy
          </div>

          <CopyField label="Payment Reference (Required)" value={data.orderRef} />

          {data.parsedFields.length === 0 ? (
            <div className="bg-[#FAF9F5] border border-[#E4E0D6] p-5 text-sm text-[#4A544F]">
              Our Brisbane accounts team is preparing your payment details for this quote. Please
              check back shortly once you receive your payment-details email.
            </div>
          ) : (
            data.parsedFields.map((field, i) => (
              <CopyField key={`${field.label}-${i}`} label={field.label} value={field.value} />
            ))
          )}
        </div>

        {/* Terms */}
        {data.terms.length > 0 && (
          <div className="bg-[#FAF9F5] border border-[#E4E0D6] p-5 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#141C18]">
              Payment &amp; Dispatch Conditions
            </div>
            <ul className="list-disc pl-5 space-y-1 text-xs text-[#4A544F]">
              {data.terms.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Confirmation Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <Link
            href={`/order/confirm-payment/?id=${encodeURIComponent(data.orderRef)}`}
            className="inline-flex items-center justify-center gap-2 bg-[#A67C52] hover:bg-[#916A43] text-white text-xs font-semibold uppercase tracking-[0.14em] py-4 px-4 transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Payment Receipt</span>
          </Link>
          <a
            href={waPaymentConfirmationLink(data.orderRef, data.formattedAmount)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 border border-[#141C18] text-[#141C18] hover:bg-[#141C18] hover:text-white text-xs font-semibold uppercase tracking-[0.14em] py-4 px-4 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Confirm on WhatsApp</span>
          </a>
        </div>
      </div>
    </main>
  );
}

export default function OrderPaymentDetailsPage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <AnnouncementBar />
      <Nav />
      <Suspense fallback={<div className="py-20 text-center text-sm">Loading...</div>}>
        <PaymentDetailsInner />
      </Suspense>
      <Footer />
    </div>
  );
}
