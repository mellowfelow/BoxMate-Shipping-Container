'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  X,
  Plus,
  Minus,
  Trash2,
  Truck,
  CheckCircle2,
  Mail,
  MessageCircle,
  Loader2,
  MapPin,
  ArrowRight,
  Info,
} from 'lucide-react';
import {
  ConditionChoice,
  SHIPPING_ZONES,
  REPLY,
  Product,
  getProductConditionOption,
} from '@/config/site';
import { calculateAutoQuote, DeliveryVehicle } from '@/lib/shipping';
import { waOrderLink } from '@/lib/whatsapp';

interface CartItem {
  product: Product;
  condition: ConditionChoice;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (id: string, condition: ConditionChoice, delta: number) => void;
  onUpdateCondition: (
    id: string,
    currentCondition: ConditionChoice,
    nextCondition: ConditionChoice
  ) => void;
  onRemove: (id: string, condition: ConditionChoice) => void;
  onClear: () => void;
}

interface SubmittedQuoteReceipt {
  id: string;
  totalIncGst: number;
  containerSubtotalIncGst: number;
  shippingIncGst: number;
  gstAmount: number;
  shippingBreakdown: string;
  zoneName: string;
  transitDays: string;
  effectiveVehicle: string;
  email: string;
  waHref?: string;
}

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onUpdateCondition,
  onRemove,
  onClear,
}: CartDrawerProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [suburb, setSuburb] = useState('');
  const [state, setState] = useState('QLD');
  const [postcode, setPostcode] = useState('4121');
  const [zoneId, setZoneId] = useState('brisbane-metro');
  const [deliveryVehicle, setDeliveryVehicle] = useState<DeliveryVehicle>('tilt-tray');
  const [paymentMethod, setPaymentMethod] = useState('bank-transfer');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState<'email' | 'whatsapp' | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState<SubmittedQuoteReceipt | null>(null);

  const quote = useMemo(() => {
    return calculateAutoQuote({
      items: items.map((i) => ({
        id: i.product.id,
        slug: i.product.slug,
        name: i.product.name,
        condition: i.condition,
        quantity: i.quantity,
        lengthFt: i.product.lengthFt,
        shippingClass: i.product.shippingClass,
      })),
      zoneId,
      postcode,
      state,
      deliveryVehicle,
      paymentMethod,
    });
  }, [items, zoneId, postcode, state, deliveryVehicle, paymentMethod]);

  if (!isOpen) return null;

  const handleSubmit = async (channel: 'email' | 'whatsapp') => {
    setErrorMsg('');

    if (!name.trim() || !email.trim() || !phone.trim() || !address.trim()) {
      setErrorMsg('Please complete your name, email address, phone, and street address.');
      return;
    }

    if (items.length === 0) {
      setErrorMsg('Add at least one container to your Quote Cart first.');
      return;
    }

    setSubmitting(channel);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formName: 'order',
          channel,
          paymentMethod,
          zoneId,
          customer: {
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            address: address.trim(),
            suburb: suburb.trim(),
            state,
            postcode: postcode.trim(),
            deliveryType: deliveryVehicle,
            deliveryZone: quote.zone.id,
            notes: notes.trim(),
          },
          items: items.map((i) => ({
            id: i.product.id,
            slug: i.product.slug,
            name: i.product.name,
            condition: i.condition,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.message || 'Unable to generate quote. Please check your details.');
        return;
      }

      const fullAddress = [address, suburb, state, postcode].filter(Boolean).join(', ');
      const waHref = waOrderLink({
        orderRef: data.orderId,
        customerName: name.trim(),
        items: data.quote.items,
        totalIncGst: data.quote.totalIncGst,
        shippingQuote: data.quote.shippingIncGst,
        shippingBreakdown: data.quote.shippingBreakdown,
        deliveryAddress: fullAddress,
        paymentMethod,
      });

      setReceipt({
        id: data.orderId,
        totalIncGst: data.quote.totalIncGst,
        containerSubtotalIncGst: data.quote.containerSubtotalIncGst,
        shippingIncGst: data.quote.shippingIncGst,
        gstAmount: data.quote.gstAmount,
        shippingBreakdown: data.quote.shippingBreakdown,
        zoneName: data.quote.zoneName,
        transitDays: data.quote.transitDays,
        effectiveVehicle: data.quote.effectiveVehicle,
        email: email.trim(),
        waHref: channel === 'whatsapp' ? waHref : undefined,
      });

      onClear();
    } catch {
      setErrorMsg('Network error submitting quote request. Please try again.');
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#141C18]/60 backdrop-blur-xs">
      <div className="relative w-full max-w-xl bg-[#F7F6F2] text-[#141C18] h-full overflow-y-auto shadow-2xl border-l border-[#E4E0D6] flex flex-col">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-[#E4E0D6] px-6 py-5 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
              Multi-Container Quote Cart
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#141C18]">
              {receipt ? `Delivered Quote #${receipt.id}` : 'Instant Delivered Quote'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setReceipt(null);
              onClose();
            }}
            className="p-2 text-[#4A544F] hover:text-[#141C18] cursor-pointer"
            aria-label="Close Quote Cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 p-6 space-y-6">
          {receipt ? (
            <div className="bg-white border border-[#E4E0D6] p-6 space-y-6">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#2E593F] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#141C18]">
                    Full Delivered Quote Issued
                  </h3>
                  <p className="mt-1 text-sm text-[#4A544F] leading-relaxed">
                    Your automated quote <strong className="font-mono">#{receipt.id}</strong> has
                    been calculated with GST and Brisbane QLD 4121 delivery and emailed to{' '}
                    <strong>{receipt.email}</strong>.
                  </p>
                </div>
              </div>

              <div className="bg-[#FAF9F5] border border-[#E4E0D6] p-5 space-y-2.5 text-sm">
                <div className="flex justify-between text-[#4A544F]">
                  <span>Container Subtotal (Inc. GST)</span>
                  <span className="font-mono font-semibold text-[#141C18] tabular-nums">
                    ${receipt.containerSubtotalIncGst.toLocaleString('en-AU')} AUD
                  </span>
                </div>
                <div className="flex justify-between text-[#4A544F]">
                  <span>Delivery ({receipt.effectiveVehicle})</span>
                  <span className="font-mono font-semibold text-[#141C18] tabular-nums">
                    {receipt.shippingIncGst === 0
                      ? 'FREE Pickup'
                      : `$${receipt.shippingIncGst.toLocaleString('en-AU')} AUD`}
                  </span>
                </div>
                <div className="text-xs text-[#6B736E]">{receipt.shippingBreakdown}</div>
                <div className="flex justify-between text-xs text-[#6B736E] pt-1">
                  <span>Includes 10% Australian GST</span>
                  <span className="font-mono tabular-nums">
                    ${receipt.gstAmount.toLocaleString('en-AU')} AUD
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-[#D8D3C6]">
                  <span className="font-semibold text-[#141C18]">Total Delivered Price</span>
                  <span className="font-mono text-2xl font-semibold text-[#141C18] tabular-nums">
                    ${receipt.totalIncGst.toLocaleString('en-AU')} AUD
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {receipt.waHref && (
                  <a
                    href={receipt.waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 bg-[#1D6B43] hover:bg-[#165434] text-white text-xs font-semibold uppercase tracking-[0.14em] py-3.5 px-5 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Open Pre-Filled Quote in WhatsApp</span>
                  </a>
                )}

                <Link
                  href={`/thank-you-order/?ref=${encodeURIComponent(receipt.id)}`}
                  onClick={() => {
                    setReceipt(null);
                    onClose();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#141C18] hover:bg-[#A67C52] text-white text-xs font-semibold uppercase tracking-[0.14em] py-3.5 px-5 transition-colors"
                >
                  <span>View Quote Confirmation Page</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="bg-white border border-[#E4E0D6] p-10 text-center space-y-4">
              <p className="font-display text-2xl text-[#141C18]">Your Quote Cart is Empty</p>
              <p className="text-sm text-[#4A544F] max-w-sm mx-auto leading-relaxed">
                Add one or multiple container types—such as a 40ft High Cube (New or Used)
                alongside a Container Home or Pool—to calculate combined delivery and receive an
                instant delivered quote.
              </p>
              <Link
                href="/shop/"
                onClick={onClose}
                className="inline-flex items-center gap-2 bg-[#141C18] hover:bg-[#A67C52] text-white text-xs font-semibold uppercase tracking-[0.15em] px-6 py-3 transition-colors"
              >
                <span>Browse Containers</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <>
              {/* Selected Multi-Container Items with Inline New/Used Switcher */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4A544F]">
                    Selected Containers ({quote.totalUnits})
                  </span>
                  <Link
                    href="/shop/"
                    onClick={onClose}
                    className="text-xs font-medium text-[#A67C52] hover:text-[#141C18]"
                  >
                    + Add Another Container Type
                  </Link>
                </div>

                {items.map(({ product, condition, quantity }) => {
                  const activeOpt = getProductConditionOption(product, condition);
                  return (
                    <div
                      key={`${product.id}:${condition}`}
                      className="bg-white border border-[#E4E0D6] p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#A67C52]">
                            {product.size} · {activeOpt.label}
                          </div>
                          <div className="font-medium text-sm text-[#141C18] truncate mt-0.5">
                            {product.name}
                          </div>
                          <div className="font-mono text-sm font-semibold text-[#141C18] mt-1 tabular-nums">
                            ${(activeOpt.price * quantity).toLocaleString('en-AU')}{' '}
                            <span className="text-[11px] font-sans font-normal text-[#787F7A]">
                              Inc. GST (${activeOpt.price.toLocaleString('en-AU')} ea)
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="flex items-center border border-[#D8D3C6]">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(product.id, condition, -1)}
                              className="p-1.5 hover:bg-[#F7F6F2] cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-mono font-semibold tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(product.id, condition, 1)}
                              className="p-1.5 hover:bg-[#F7F6F2] cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemove(product.id, condition)}
                            className="p-1.5 text-[#787F7A] hover:text-red-700 cursor-pointer"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {product.conditionOptions.length > 1 && (
                        <div className="pt-2.5 border-t border-[#EFECE4] flex items-center justify-between gap-2">
                          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#787F7A]">
                            Condition:
                          </span>
                          <div className="grid grid-cols-2 gap-1.5">
                            {product.conditionOptions.map((opt) => {
                              const isCurrent = opt.id === activeOpt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => onUpdateCondition(product.id, condition, opt.id)}
                                  className={`px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                                    isCurrent
                                      ? 'border-[#141C18] bg-[#141C18] text-white'
                                      : 'border-[#D8D3C6] bg-[#FAF9F5] text-[#4A544F] hover:border-[#141C18]'
                                  }`}
                                >
                                  {opt.shortLabel} (${opt.price.toLocaleString('en-AU')})
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Automatic Location & Delivery Calculator */}
              <div className="bg-white border border-[#E4E0D6] p-5 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18]">
                  <Truck className="w-4 h-4 text-[#A67C52]" />
                  <span>Location &amp; Automated Shipping (ex Brisbane QLD 4121)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5E6762] mb-1">
                      Delivery Postcode *
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={postcode}
                      onChange={(e) => setPostcode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="e.g. 4121, 2000, 3000"
                      className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3 py-2 text-sm font-mono focus:outline-none focus:border-[#141C18]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5E6762] mb-1">
                      State
                    </label>
                    <select
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3 py-2 text-sm focus:outline-none focus:border-[#141C18]"
                    >
                      <option value="QLD">QLD</option>
                      <option value="NSW">NSW</option>
                      <option value="ACT">ACT</option>
                      <option value="VIC">VIC</option>
                      <option value="SA">SA</option>
                      <option value="WA">WA</option>
                      <option value="NT">NT</option>
                      <option value="TAS">TAS</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5E6762] mb-1">
                      Unloading Method
                    </label>
                    <select
                      value={deliveryVehicle}
                      onChange={(e) => setDeliveryVehicle(e.target.value as DeliveryVehicle)}
                      className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3 py-2 text-sm focus:outline-none focus:border-[#141C18]"
                    >
                      <option value="tilt-tray">Tilt-Tray Truck (10ft/20ft)</option>
                      <option value="side-loader">Side-Loader Truck (20ft/40ft)</option>
                      <option value="crane-truck">Crane / Hiab Placement</option>
                      <option value="depot-pickup">Brisbane Depot Pickup ($0)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5E6762] mb-1">
                      Fallback Region
                    </label>
                    <select
                      value={zoneId}
                      onChange={(e) => setZoneId(e.target.value)}
                      className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3 py-2 text-sm focus:outline-none focus:border-[#141C18]"
                    >
                      {SHIPPING_ZONES.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.regionLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="bg-[#FAF9F5] border border-[#E4E0D6] p-3.5 text-xs space-y-1.5">
                  <div className="flex items-center gap-1.5 font-semibold text-[#141C18]">
                    <MapPin className="w-3.5 h-3.5 text-[#A67C52]" />
                    <span>Detected Corridor: {quote.zone.name}</span>
                  </div>
                  <div className="text-[#5E6762]">
                    {quote.shippingBreakdown} · Est. Transit: {quote.zone.transitDays}
                  </div>
                  {quote.vehicleUpgradeReason && (
                    <div className="flex items-start gap-1.5 text-[#8A6239] pt-1">
                      <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{quote.vehicleUpgradeReason}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Client Details Form */}
              <div className="bg-white border border-[#E4E0D6] p-5 space-y-3.5">
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18]">
                  Recipient &amp; Site Details (For Auto-Emailed Quote)
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5E6762] mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Lachlan Murray"
                      className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3 py-2 text-sm focus:outline-none focus:border-[#141C18]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5E6762] mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="04XX XXX XXX"
                      className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3 py-2 text-sm focus:outline-none focus:border-[#141C18]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5E6762] mb-1">
                    Email Address (Receives Automated Full Quote) *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com.au"
                    className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3 py-2 text-sm focus:outline-none focus:border-[#141C18]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5E6762] mb-1">
                      Delivery Street Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="42 Coastal Way"
                      className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3 py-2 text-sm focus:outline-none focus:border-[#141C18]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5E6762] mb-1">
                      Suburb
                    </label>
                    <input
                      type="text"
                      value={suburb}
                      onChange={(e) => setSuburb(e.target.value)}
                      placeholder="Holland Park"
                      className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3 py-2 text-sm focus:outline-none focus:border-[#141C18]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5E6762] mb-1">
                    Preferred Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3 py-2 text-sm focus:outline-none focus:border-[#141C18]"
                  >
                    {REPLY.paymentMethods.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5E6762] mb-1">
                    Site Access / Placement Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Gate width, overhead wires, door orientation..."
                    className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3 py-2 text-sm focus:outline-none focus:border-[#141C18]"
                  />
                </div>
              </div>

              {/* Live Authoritative Delivered Summary */}
              <div className="bg-[#141C18] text-[#F7F6F2] p-5 space-y-2.5 text-sm">
                <div className="flex justify-between text-[#C9C5B9]">
                  <span>
                    Containers ({quote.totalUnits} unit{quote.totalUnits === 1 ? '' : 's'}, Inc.
                    GST)
                  </span>
                  <span className="font-mono tabular-nums">
                    ${quote.containerSubtotalIncGst.toLocaleString('en-AU')} AUD
                  </span>
                </div>
                {quote.discountAmountIncGst > 0 && (
                  <div className="flex justify-between text-[#9ED6B5]">
                    <span>2% Digital Settlement Discount</span>
                    <span className="font-mono tabular-nums">
                      -${quote.discountAmountIncGst.toLocaleString('en-AU')} AUD
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#C9C5B9]">
                  <span>Auto-Calculated Delivery ({quote.zone.regionLabel})</span>
                  <span className="font-mono tabular-nums">
                    {quote.shippingIncGst === 0
                      ? 'FREE ($0)'
                      : `$${quote.shippingIncGst.toLocaleString('en-AU')} AUD`}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-[#9AA19C]">
                  <span>Includes 10% Australian GST</span>
                  <span className="font-mono tabular-nums">
                    ${quote.gstAmount.toLocaleString('en-AU')} AUD
                  </span>
                </div>
                <div className="pt-3 border-t border-white/15 flex items-baseline justify-between">
                  <span className="font-semibold uppercase tracking-[0.12em] text-xs">
                    Final Delivered Price
                  </span>
                  <span className="font-mono text-2xl font-semibold text-white tabular-nums">
                    ${quote.totalIncGst.toLocaleString('en-AU')} AUD
                  </span>
                </div>
              </div>

              {errorMsg && (
                <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 text-xs font-medium">
                  {errorMsg}
                </div>
              )}

              {/* Dual Channel Submission Buttons (Both Auto-Email Full Quote) */}
              <div className="space-y-2.5 pb-4">
                <button
                  type="button"
                  disabled={submitting !== null}
                  onClick={() => handleSubmit('email')}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#A67C52] hover:bg-[#916A43] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.15em] py-4 px-5 transition-colors cursor-pointer"
                >
                  {submitting === 'email' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Mail className="w-4 h-4" />
                  )}
                  <span>Generate &amp; Auto-Email Complete Quote</span>
                </button>

                <button
                  type="button"
                  disabled={submitting !== null}
                  onClick={() => handleSubmit('whatsapp')}
                  className="w-full inline-flex items-center justify-center gap-2 border border-[#141C18] text-[#141C18] hover:bg-[#141C18] hover:text-white disabled:opacity-60 text-xs font-semibold uppercase tracking-[0.15em] py-3.5 px-5 transition-colors cursor-pointer"
                >
                  {submitting === 'whatsapp' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <MessageCircle className="w-4 h-4" />
                  )}
                  <span>Submit Quote &amp; Continue on WhatsApp</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
