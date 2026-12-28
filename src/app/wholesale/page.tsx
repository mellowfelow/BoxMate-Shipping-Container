'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Building2, CheckCircle2, Loader2, Send } from 'lucide-react';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ChatHub from '@/components/ChatHub';

export default function WholesalePage() {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [enquiryId, setEnquiryId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formName: 'wholesale',
          name: name.trim(),
          company: company.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: `Commercial Bulk Order Enquiry — ${company || name}`,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.message || 'Unable to submit commercial enquiry.');
        return;
      }
      setEnquiryId(data.enquiryId);
    } catch {
      setErrorMsg('Network error submitting form. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <AnnouncementBar />
      <Nav />

      <main id="main">
        <section className="bg-white border-b border-[#E4E0D6]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A67C52]">
              <Building2 className="w-3.5 h-3.5" />
              <span>Commercial, Civil &amp; Bulk Fleet Supply</span>
            </div>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#141C18]">
              Wholesale &amp; Project Procurement
            </h1>
            <p className="mt-3 text-base text-[#4A544F] max-w-2xl leading-relaxed">
              Multi-unit fleet pricing for Australian construction firms, developers, agricultural
              enterprises, and accommodation operators. Direct Brisbane QLD 4121 allocation and
              scheduled multi-drop delivery.
            </p>
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          {enquiryId ? (
            <div className="bg-white border border-[#E4E0D6] p-10 text-center space-y-4">
              <CheckCircle2 className="w-10 h-10 text-[#2E593F] mx-auto" />
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A67C52]">
                Commercial Brief Logged · #{enquiryId}
              </div>
              <h2 className="font-display text-3xl font-semibold text-[#141C18]">
                Thank You — Our Wholesale Desk Is Reviewing Your Brief
              </h2>
              <p className="text-sm text-[#4A544F] max-w-md mx-auto">
                We will prepare volume-discounted GST-inclusive pricing and coordinated freight
                schedules for your project.
              </p>
              <Link
                href="/shop/"
                className="inline-block bg-[#141C18] hover:bg-[#A67C52] text-white text-xs font-semibold uppercase tracking-[0.15em] px-6 py-3.5 transition-colors"
              >
                Return to Shop
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-[#E4E0D6] p-6 sm:p-10 space-y-5"
            >
              <h2 className="font-display text-3xl font-semibold text-[#141C18]">
                Request Commercial Volume Pricing
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                    Contact Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm focus:outline-none focus:border-[#141C18]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                    Company / Entity Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm focus:outline-none focus:border-[#141C18]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm focus:outline-none focus:border-[#141C18]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm focus:outline-none focus:border-[#141C18]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                  Project Scope, Unit Quantities &amp; Delivery Postcode(s) *
                </label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Example: 5x 20ft Brand New storage containers + 2x 20ft Site Offices delivered to Townsville 4810 by next month..."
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
                className="inline-flex items-center justify-center gap-2 bg-[#141C18] hover:bg-[#A67C52] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.16em] px-8 py-4 transition-colors cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>Submit Commercial Tender</span>
              </button>
            </form>
          )}
        </section>
      </main>

      <Footer />
      <ChatHub />
    </div>
  );
}
