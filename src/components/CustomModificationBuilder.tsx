'use client';

import { useState } from 'react';
import { Wrench, CheckCircle2, Loader2, Send } from 'lucide-react';

const BASE_UNITS = [
  '10ft Compact Steel Module (2.59m)',
  '20ft General Purpose (2.59m)',
  '20ft High Cube (2.90m Extra Height)',
  '40ft General Purpose (2.59m)',
  '40ft High Cube (2.90m Extra Height)',
  'Multi-Container Linked Build',
];

const SHELL_CONDITIONS = [
  {
    id: 'Brand New (Single Trip)',
    label: 'Brand New (Single Trip)',
    detail: 'Pristine marine Corten steel shell, ideal for architectural studios, homes & retail',
  },
  {
    id: 'Used (Cargo Worthy)',
    label: 'Used (Cargo Worthy)',
    detail: 'Wind & watertight inspected steel shell — cost-effective for workshops & industrial fit-outs',
  },
];

const MOD_OPTIONS = [
  'Commercial Black Aluminium Sliding Glass Doors',
  '50mm / 75mm EPS Thermal Wall & Roof Insulation',
  'AS/NZS 3000 240V Electrical Fit-Out + LED Downlights',
  'Split-System Reverse-Cycle Air Conditioning',
  'Steel Roller Shutter / Serving Awning Window',
  'Kitchenette & Ensuite Plumbing Rough-In',
  'Marine 2-Pack Architectural Exterior Repaint (Colorbond)',
  'Heavy-Duty Steel Workbench & Internal Shelving',
  'Whirlybird Roof Vents & Security Lockboxes',
];

export default function CustomModificationBuilder() {
  const [baseUnit, setBaseUnit] = useState(BASE_UNITS[2]);
  const [shellCondition, setShellCondition] = useState(SHELL_CONDITIONS[0].id);
  const [selectedMods, setSelectedMods] = useState<string[]>([
    '50mm / 75mm EPS Thermal Wall & Roof Insulation',
    'AS/NZS 3000 240V Electrical Fit-Out + LED Downlights',
  ]);
  const [paintColour, setPaintColour] = useState('Monument Charcoal / Eucalyptus');
  const [postcode, setPostcode] = useState('4121');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [brief, setBrief] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const toggleMod = (mod: string) => {
    setSelectedMods((prev) =>
      prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!name.trim() || !email.trim()) {
      setErrorMsg('Please enter your name and email address.');
      return;
    }

    setSubmitting(true);
    try {
      const structuredMessage = [
        `CUSTOM MODIFICATION BRIEF`,
        `Base Unit Size & Type: ${baseUnit}`,
        `Base Shell Condition: ${shellCondition}`,
        `Preferred Exterior Finish: ${paintColour}`,
        `Delivery Postcode: ${postcode || 'Not specified'}`,
        `Selected Modifications:\n${selectedMods.map((m) => `- ${m}`).join('\n') || '- Custom brief only'}`,
        `Additional Client Specifications:\n${brief || 'None provided'}`,
      ].join('\n\n');

      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formName: 'contact',
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: `Custom Container Modification Brief — ${baseUnit} (${shellCondition})`,
          message: structuredMessage,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.message || 'Unable to submit brief right now.');
        return;
      }

      setSubmittedRef(data.enquiryId);
    } catch {
      setErrorMsg('Network error submitting custom brief. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="bg-white border border-[#E4E0D6] p-8 sm:p-12 text-center space-y-4">
        <CheckCircle2 className="w-10 h-10 text-[#2E593F] mx-auto" />
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
          Modification Brief Logged · #{submittedRef}
        </div>
        <h3 className="font-display text-3xl font-semibold text-[#141C18]">
          Our Brisbane Fabrication Team Has Your Spec
        </h3>
        <p className="text-sm text-[#4A544F] max-w-lg mx-auto leading-relaxed">
          We have recorded your custom {shellCondition.toLowerCase()} {baseUnit} configuration under
          reference <strong className="font-mono">#{submittedRef}</strong> and will reply with an
          engineered draw-up and GST-inclusive delivered price to postcode {postcode}.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmittedRef(null);
            setBrief('');
          }}
          className="inline-flex items-center gap-2 border border-[#141C18] text-[#141C18] hover:bg-[#141C18] hover:text-white text-xs font-semibold uppercase tracking-[0.15em] px-6 py-3 transition-colors cursor-pointer"
        >
          Configure Another Custom Build
        </button>
      </div>
    );
  }

  return (
    <form
      id="custom-builder"
      onSubmit={handleSubmit}
      className="bg-white border border-[#E4E0D6] p-6 sm:p-10 space-y-8"
    >
      <div className="border-b border-[#EFECE4] pb-6">
        <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
          <Wrench className="w-3.5 h-3.5" />
          <span>Bespoke Brisbane Fabrication Studio</span>
        </div>
        <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#141C18]">
          Design Your Own Modified Container
        </h2>
        <p className="mt-2 text-sm text-[#4A544F] max-w-2xl leading-relaxed">
          Select your base steel size (Standard or High Cube), choose Brand New or Used shell
          condition, pick architectural upgrades, and describe your layout—our Brisbane QLD 4121
          team will prepare an itemised GST-inclusive quote with transport.
        </p>
      </div>

      {/* Step 1: Base Shell Size */}
      <div className="space-y-3">
        <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18]">
          1. Choose Base Container Size &amp; Height
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {BASE_UNITS.map((unit) => (
            <button
              key={unit}
              type="button"
              onClick={() => setBaseUnit(unit)}
              className={`text-left px-4 py-3 text-sm border transition-colors cursor-pointer ${
                baseUnit === unit
                  ? 'border-[#141C18] bg-[#141C18] text-white font-medium'
                  : 'border-[#E4E0D6] bg-[#FAF9F5] text-[#141C18] hover:border-[#141C18]/50'
              }`}
            >
              {unit}
            </button>
          ))}
        </div>
      </div>

      {/* Step 2: Base Shell Condition (New vs Used) */}
      <div className="space-y-3">
        <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18]">
          2. Choose Base Container Condition
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SHELL_CONDITIONS.map((cond) => {
            const active = shellCondition === cond.id;
            return (
              <button
                key={cond.id}
                type="button"
                onClick={() => setShellCondition(cond.id)}
                className={`text-left p-4 border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#141C18] bg-[#141C18] text-white'
                    : 'border-[#E4E0D6] bg-[#FAF9F5] text-[#141C18] hover:border-[#141C18]/50'
                }`}
              >
                <div className="text-xs font-semibold uppercase tracking-[0.14em]">
                  {cond.label}
                </div>
                <div
                  className={`text-xs mt-1 leading-relaxed ${
                    active ? 'text-[#C9C5B9]' : 'text-[#5E6762]'
                  }`}
                >
                  {cond.detail}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 3: Architectural & Trade Modifications */}
      <div className="space-y-3">
        <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18]">
          3. Select Structural &amp; Architectural Upgrades
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {MOD_OPTIONS.map((mod) => {
            const active = selectedMods.includes(mod);
            return (
              <button
                key={mod}
                type="button"
                onClick={() => toggleMod(mod)}
                className={`text-left px-4 py-3 text-sm border flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#A67C52] bg-[#FAF8F3] text-[#141C18] font-medium'
                    : 'border-[#E4E0D6] bg-white text-[#4A544F] hover:border-[#141C18]/40'
                }`}
              >
                <span>{mod}</span>
                <span
                  className={`w-4 h-4 shrink-0 border flex items-center justify-center text-[10px] ${
                    active
                      ? 'border-[#A67C52] bg-[#A67C52] text-white'
                      : 'border-[#C8C3B6]'
                  }`}
                >
                  {active ? '✓' : ''}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 4: Custom Finish & Client Brief */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
            Preferred Colorbond / Exterior Paint Colour
          </label>
          <input
            type="text"
            value={paintColour}
            onChange={(e) => setPaintColour(e.target.value)}
            className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm focus:outline-none focus:border-[#141C18]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
            Delivery Postcode
          </label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={postcode}
            onChange={(e) => setPostcode(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder="e.g. 4121"
            className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm font-mono focus:outline-none focus:border-[#141C18]"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
          Describe Your Custom Layout, Window Placement or Specific Requirements
        </label>
        <textarea
          rows={4}
          value={brief}
          onChange={(e) => setBrief(e.target.value)}
          placeholder="Tell us about intended use (café pop-up, studio, workshop, mine-site switchroom), door positions, shelving heights, or timelines..."
          className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm focus:outline-none focus:border-[#141C18]"
        />
      </div>

      {/* Contact Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[#EFECE4]">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
            Your Name *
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
            Email Address *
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
            Phone Number
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm focus:outline-none focus:border-[#141C18]"
          />
        </div>
      </div>

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 text-xs font-medium">
          {errorMsg}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 bg-[#141C18] hover:bg-[#A67C52] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.16em] px-8 py-4 transition-colors cursor-pointer"
      >
        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        <span>Submit Custom Modification Brief</span>
      </button>
    </form>
  );
}
