'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Upload, Loader2, ArrowRight } from 'lucide-react';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';

function ConfirmPaymentInner() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get('id') || '';

  const [orderRef, setOrderRef] = useState(initialId);
  const [note, setNote] = useState('');
  const [filename, setFilename] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!orderRef.trim()) {
      setErrorMsg('Please enter your Quote or Order Reference number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/order/confirm-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderRef: orderRef.trim(),
          note: note.trim(),
          receiptFilename: filename,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.message || 'Unable to log payment confirmation.');
        return;
      }
      setDone(true);
    } catch {
      setErrorMsg('Network error submitting payment confirmation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main id="main" className="max-w-xl mx-auto px-4 sm:px-6 py-16">
      <div className="bg-white border border-[#E4E0D6] p-8 sm:p-10">
        {done ? (
          <div className="text-center space-y-5">
            <CheckCircle2 className="w-12 h-12 text-[#2E593F] mx-auto" />
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
              Confirmation Logged · #{orderRef}
            </div>
            <h1 className="font-display text-3xl font-semibold text-[#141C18]">
              Payment Notice Received
            </h1>
            <p className="text-sm text-[#4A544F] leading-relaxed">
              Our Brisbane QLD 4121 dispatch team has been notified. Once funds clear, we will
              confirm your transport truck arrival window via email and phone.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-[#141C18] hover:bg-[#A67C52] text-white text-xs font-semibold uppercase tracking-[0.15em] px-7 py-3.5 transition-colors"
            >
              <span>Return Home</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
                Remittance Notification
              </div>
              <h2 className="mt-1 font-display text-3xl font-semibold text-[#141C18]">
                Confirm Payment &amp; Lock In Dispatch
              </h2>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                Quote / Order Reference *
              </label>
              <input
                type="text"
                required
                value={orderRef}
                onChange={(e) => setOrderRef(e.target.value)}
                placeholder="BM-XXXXXX"
                className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm font-mono focus:outline-none focus:border-[#141C18]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                Attach Transfer Receipt / Screenshot (Optional)
              </label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setFilename(e.target.files?.[0]?.name || '')}
                className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm"
              />
              {filename && (
                <div className="text-xs text-[#2E593F] mt-1">Selected: {filename}</div>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                Bank Transaction Reference / Delivery Timing Note
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. EFT transfer sent from ANZ, preferred delivery Tuesday morning..."
                className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm focus:outline-none focus:border-[#141C18]"
              />
            </div>

            {errorMsg && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 text-xs">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#141C18] hover:bg-[#A67C52] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.15em] py-4 transition-colors cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              <span>Submit Payment Confirmation</span>
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

export default function ConfirmPaymentPage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <AnnouncementBar />
      <Nav />
      <Suspense fallback={<div className="py-20 text-center text-sm">Loading...</div>}>
        <ConfirmPaymentInner />
      </Suspense>
      <Footer />
    </div>
  );
}
