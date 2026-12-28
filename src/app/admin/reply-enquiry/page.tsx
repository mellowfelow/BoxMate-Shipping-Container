'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Send, Loader2, CheckCircle2 } from 'lucide-react';
import { useAdminPasscode } from '@/components/admin/AdminPasscodeContext';
import type { Enquiry } from '@/lib/enquiryStore';

function ReplyEnquiryInner() {
  const searchParams = useSearchParams();
  const enquiryId = searchParams.get('id') || '';
  const { passcode } = useAdminPasscode();

  const [enquiry, setEnquiry] = useState<Enquiry | null>(null);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(Boolean(passcode && enquiryId));
  const [sending, setSending] = useState(false);
  const [doneMsg, setDoneMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!passcode || !enquiryId) return;
    let active = true;
    fetch(`/api/admin/enquiries/${encodeURIComponent(enquiryId)}`, {
      headers: { 'X-Admin-Passcode': passcode },
    })
      .then((res) => res.json())
      .then((json) => {
        if (active) setEnquiry(json.enquiry || null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [passcode, enquiryId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode || !enquiry || !replyText.trim()) return;
    setSending(true);
    setErrorMsg('');
    setDoneMsg('');

    try {
      const res = await fetch('/api/admin/reply-enquiry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Passcode': passcode,
        },
        body: JSON.stringify({
          enquiryId: enquiry.id,
          replyMessage: replyText.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.error || 'Failed to send reply.');
        return;
      }
      setDoneMsg(
        json.emailSent
          ? `Reply emailed to ${enquiry.email} and marked as replied.`
          : `Reply saved and marked as replied (configure SMTP env vars to send live email).`
      );
    } catch {
      setErrorMsg('Network error sending reply.');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#A67C52]" />
      </div>
    );
  }

  if (!enquiry) {
    return (
      <div className="bg-white border border-[#E4E0D6] p-10 text-center">
        Select an enquiry first.
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link
          href={`/admin/enquiries/${enquiry.id}/`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#5E6762] hover:text-[#141C18] mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Enquiry #{enquiry.id}</span>
        </Link>
        <h1 className="font-display text-4xl font-semibold text-[#141C18]">
          Reply to {enquiry.name}
        </h1>
        <p className="text-sm text-[#5E6762] mt-1">{enquiry.email}</p>
      </div>

      <div className="bg-[#FAF9F5] border border-[#E4E0D6] p-5 text-xs text-[#4A544F] whitespace-pre-wrap">
        <strong className="text-[#141C18] block mb-1">Original Message:</strong>
        {enquiry.message}
      </div>

      <form onSubmit={handleSend} className="bg-white border border-[#E4E0D6] p-6 sm:p-8 space-y-5">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
            Your Reply (Sent in Branded Light HTML Email)
          </label>
          <textarea
            rows={7}
            required
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Hi there, thanks for reaching out to Box Mate Brisbane..."
            className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm focus:outline-none focus:border-[#141C18]"
          />
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 text-xs">
            {errorMsg}
          </div>
        )}
        {doneMsg && (
          <div className="bg-[#EEF4F0] border border-[#C5DBC9] text-[#24523A] px-4 py-3 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{doneMsg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={sending}
          className="inline-flex items-center gap-2 bg-[#141C18] hover:bg-[#A67C52] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.15em] px-8 py-4 transition-colors cursor-pointer"
        >
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          <span>Send Reply Email</span>
        </button>
      </form>
    </div>
  );
}

export default function ReplyEnquiryPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm">Loading...</div>}>
      <ReplyEnquiryInner />
    </Suspense>
  );
}
