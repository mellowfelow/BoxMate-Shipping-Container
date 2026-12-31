'use client';

import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, CheckCircle2, Loader2, Send } from 'lucide-react';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ChatHub from '@/components/ChatHub';
import { CONTACT } from '@/config/site';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('General Container & Delivery Enquiry');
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
          formName: 'contact',
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.message || 'Unable to send message.');
        return;
      }
      setEnquiryId(data.enquiryId);
    } catch {
      setErrorMsg('Network error sending message.');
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
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A67C52]">
              Brisbane QLD 4121 Support Desk
            </div>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#141C18]">
              Contact Our Container Specialists
            </h1>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#E4E0D6] p-8 space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[#141C18]">
                Direct Yard &amp; Dispatch Details
              </h2>
              <div className="space-y-4 text-sm text-[#4A544F]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#A67C52] shrink-0 mt-1" />
                  <div>
                    <div className="font-semibold text-[#141C18]">Dispatch Location</div>
                    <div>{CONTACT.location}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#A67C52] shrink-0 mt-1" />
                  <div>
                    <div className="font-semibold text-[#141C18]">Phone</div>
                    <div>{CONTACT.phone}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#A67C52] shrink-0 mt-1" />
                  <div>
                    <div className="font-semibold text-[#141C18]">Email</div>
                    <div>{CONTACT.email}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#A67C52] shrink-0 mt-1" />
                  <div>
                    <div className="font-semibold text-[#141C18]">Trading Hours</div>
                    <div>{CONTACT.hours}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {enquiryId ? (
              <div className="bg-white border border-[#E4E0D6] p-10 text-center space-y-4">
                <CheckCircle2 className="w-10 h-10 text-[#2E593F] mx-auto" />
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A67C52]">
                  Enquiry Logged · #{enquiryId}
                </div>
                <h2 className="font-display text-3xl font-semibold text-[#141C18]">
                  Message Received
                </h2>
                <p className="text-sm text-[#4A544F]">
                  Our Brisbane office has received your enquiry and will respond via email shortly.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="bg-white border border-[#E4E0D6] p-8 space-y-4"
              >
                <h2 className="font-display text-2xl font-semibold text-[#141C18]">
                  Send an Enquiry
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1">
                      Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm focus:outline-none focus:border-[#141C18]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-phone" className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1">
                      Phone
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm focus:outline-none focus:border-[#141C18]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1">
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm focus:outline-none focus:border-[#141C18]"
                  />
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm focus:outline-none focus:border-[#141C18]"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1">
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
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
                  className="inline-flex items-center gap-2 bg-[#141C18] hover:bg-[#A67C52] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.15em] px-8 py-4 transition-colors cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      <Footer />
      <ChatHub />
    </div>
  );
}
