'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2, Reply, FileText, Download, ExternalLink } from 'lucide-react';
import { useAdminPasscode } from '@/components/admin/AdminPasscodeContext';
import StatusBadge from '@/components/admin/StatusBadge';
import type { Enquiry } from '@/lib/enquiryStore';

export default function AdminEnquiryDetailPage() {
  const params = useParams<{ id: string }>();
  const { passcode } = useAdminPasscode();
  const [enquiry, setEnquiry] = useState<Enquiry | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!passcode || !params?.id) return;
    fetch(`/api/admin/enquiries/${encodeURIComponent(params.id)}`, {
      headers: { 'X-Admin-Passcode': passcode },
    })
      .then((res) => res.json())
      .then((json) => setEnquiry(json.enquiry || null))
      .finally(() => setLoading(false));
  }, [passcode, params?.id]);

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
        Enquiry not found.
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/enquiries/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#5E6762] hover:text-[#141C18] mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Enquiries</span>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="font-display text-4xl font-semibold text-[#141C18]">
              Enquiry #{enquiry.id}
            </h1>
            <StatusBadge status={enquiry.status} />
          </div>
        </div>

        <Link
          href={`/admin/reply-enquiry/?id=${encodeURIComponent(enquiry.id)}`}
          className="inline-flex items-center gap-2 bg-[#A67C52] hover:bg-[#916A43] text-white text-xs font-semibold uppercase tracking-[0.15em] px-5 py-3.5 transition-colors"
        >
          <Reply className="w-4 h-4" />
          <span>Compose Email Reply</span>
        </Link>
      </div>

      <div className="bg-white border border-[#E4E0D6] p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-b border-[#EFECE4] pb-6">
          <div>
            <span className="text-xs uppercase text-[#787F7A] block">Sender</span>
            <strong>{enquiry.name}</strong>
          </div>
          <div>
            <span className="text-xs uppercase text-[#787F7A] block">Email</span>
            <span className="text-[#A67C52]">{enquiry.email}</span>
          </div>
          {enquiry.phone && (
            <div>
              <span className="text-xs uppercase text-[#787F7A] block">Phone</span>
              <span className="font-mono">{enquiry.phone}</span>
            </div>
          )}
          {enquiry.company && (
            <div>
              <span className="text-xs uppercase text-[#787F7A] block">Company / Project</span>
              <span>{enquiry.company}</span>
            </div>
          )}
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#787F7A] mb-2">
            {enquiry.subject}
          </div>
          <div className="bg-[#FAF9F5] border border-[#E4E0D6] p-5 text-sm text-[#141C18] whitespace-pre-wrap leading-relaxed font-sans">
            {enquiry.message}
          </div>
        </div>

        {(enquiry.planAttachment || enquiry.planLink) && (
          <div className="pt-4 border-t border-[#EFECE4] space-y-4">
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A67C52]">
              Client Uploaded Floor Plan / Drawing
            </div>

            {enquiry.planAttachment && (
              <div className="border border-[#E4E0D6] bg-[#FAF9F5] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-5 h-5 text-[#A67C52] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#141C18] truncate">
                        {enquiry.planAttachment.fileName}
                      </div>
                      <div className="text-xs font-mono text-[#5E6762]">
                        {enquiry.planAttachment.mimeType} ·{' '}
                        {Math.max(1, Math.round(enquiry.planAttachment.sizeBytes / 1024))} KB
                      </div>
                    </div>
                  </div>
                  <a
                    href={enquiry.planAttachment.dataUrl}
                    download={enquiry.planAttachment.fileName}
                    className="inline-flex items-center gap-1.5 bg-[#141C18] hover:bg-[#A67C52] text-white text-xs font-semibold uppercase tracking-[0.14em] px-4 py-2.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Plan</span>
                  </a>
                </div>

                {enquiry.planAttachment.mimeType.startsWith('image/') && (
                  <div className="border border-[#E4E0D6] bg-white p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={enquiry.planAttachment.dataUrl}
                      alt={enquiry.planAttachment.fileName}
                      className="max-h-96 w-auto mx-auto object-contain"
                    />
                  </div>
                )}
              </div>
            )}

            {enquiry.planLink && (
              <a
                href={enquiry.planLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#A67C52] hover:text-[#141C18]"
              >
                <span>Open External CAD / Plan Link</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        )}

        {enquiry.reply && (
          <div className="pt-4 border-t border-[#EFECE4]">
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2E593F] mb-2">
              Sent Reply ({new Date(enquiry.reply.repliedAt).toLocaleString('en-AU')})
            </div>
            <div className="bg-[#EEF4F0] border border-[#C5DBC9] p-5 text-sm text-[#141C18] whitespace-pre-wrap">
              {enquiry.reply.text}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
