'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import AnnouncementBar from '@/components/AnnouncementBar';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ChatHub from '@/components/ChatHub';
import { FAQS } from '@/config/site';

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18]">
      <AnnouncementBar />
      <Nav />

      <main id="main">
        <section className="bg-white border-b border-[#E4E0D6]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A67C52]">
              Logistics, GST &amp; Specifications
            </div>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#141C18]">
              Frequently Asked Questions
            </h1>
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="bg-white border border-[#E4E0D6] divide-y divide-[#EFECE4]">
            {FAQS.map((faq, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full px-6 sm:px-8 py-5 text-left flex items-center justify-between gap-4 hover:bg-[#FAF9F5] transition-colors cursor-pointer"
                  >
                    <span className="font-display text-xl sm:text-2xl font-semibold text-[#141C18]">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#A67C52] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 sm:px-8 pb-6 text-sm text-[#4A544F] leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
      <ChatHub />
    </div>
  );
}
