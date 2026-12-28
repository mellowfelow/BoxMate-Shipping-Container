'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useAdminPasscode } from './AdminPasscodeContext';
import { SITE } from '@/config/site';

export default function PasscodeGate({ children }: { children: React.ReactNode }) {
  const { passcode, setPasscode } = useAdminPasscode();
  const [inputCode, setInputCode] = useState('');
  const [confirmCode, setConfirmCode] = useState('');
  const [setupRequired, setSetupRequired] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (passcode) return;
    fetch('/api/admin/auth')
      .then((res) => res.json())
      .then((json) => {
        setSetupRequired(!json.configured);
      })
      .catch(() => setSetupRequired(false));
  }, [passcode]);

  if (passcode) {
    return <>{children}</>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (setupRequired) {
      if (inputCode.trim().length < 8) {
        setErrorMsg('Please set an admin passcode of at least 8 characters.');
        return;
      }
      if (inputCode !== confirmCode) {
        setErrorMsg('Passcodes do not match.');
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: setupRequired ? 'claim' : 'verify',
          passcode: inputCode.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        if (data.setupRequired) {
          setSetupRequired(true);
        }
        setErrorMsg(data.error || 'Authentication failed.');
        return;
      }

      setPasscode(inputCode.trim());
    } catch {
      setErrorMsg('Network error communicating with authentication server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141C18] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#E4E0D6] p-8 sm:p-10 space-y-6 shadow-sm">
        <div className="text-center space-y-2.5">
          <div className="relative w-14 h-14 bg-[#141C18] border border-[#C89D6C]/50 mx-auto overflow-hidden">
            <Image
              src="/images/boxmate-emblem.jpg"
              alt="Box Mate Emblem"
              fill
              sizes="56px"
              referrerPolicy="no-referrer"
              className="object-cover scale-110"
            />
          </div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A67C52]">
            {SITE.shortName} Reply Portal
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#141C18]">
            {setupRequired ? 'First-Run Admin Setup' : 'Staff Portal Sign-In'}
          </h1>
          <p className="text-xs text-[#5E6762] leading-relaxed">
            {setupRequired
              ? 'No ADMIN_PASSCODE environment variable is configured yet. Create your private Reply Portal passcode below (stored as a salted hash on the server).'
              : 'Enter your Brisbane dispatch passcode to manage automated quotes, shipping rates, payment details, and customer enquiries.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
              {setupRequired ? 'Create Admin Passcode (Min 8 chars)' : 'Admin Passcode'}
            </label>
            <input
              type="password"
              required
              autoFocus
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              placeholder="••••••••••••"
              className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm font-mono focus:outline-none focus:border-[#141C18]"
            />
          </div>

          {setupRequired && (
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                Confirm Passcode
              </label>
              <input
                type="password"
                required
                value={confirmCode}
                onChange={(e) => setConfirmCode(e.target.value)}
                placeholder="••••••••••••"
                className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm font-mono focus:outline-none focus:border-[#141C18]"
              />
            </div>
          )}

          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-3.5 py-2.5 text-xs">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || setupRequired === null}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#141C18] hover:bg-[#A67C52] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.16em] py-4 transition-colors cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{setupRequired ? 'Set Passcode & Enter Portal' : 'Unlock Reply Portal'}</span>
          </button>
        </form>

        <div className="pt-4 border-t border-[#EFECE4] text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E6762] hover:text-[#141C18]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Storefront</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
