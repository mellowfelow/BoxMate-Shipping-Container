'use client';

import { useState, useMemo } from 'react';
import { Calculator, MapPin, Plus, ArrowRight } from 'lucide-react';
import {
  ConditionChoice,
  PRODUCTS,
  SHIPPING_ZONES,
  getProductConditionOption,
} from '@/config/site';
import { calculateAutoQuote, DeliveryVehicle } from '@/lib/shipping';
import { useCart } from './CartContext';

export default function QuoteCalculator() {
  const { addToCart, openCart } = useCart();
  const [selectedSlug, setSelectedSlug] = useState(PRODUCTS[0].slug);
  const [primaryCondition, setPrimaryCondition] = useState<ConditionChoice>(
    PRODUCTS[0].defaultCondition
  );
  const [secondSlug, setSecondSlug] = useState<string>('');
  const [secondaryCondition, setSecondaryCondition] = useState<ConditionChoice>('new');
  const [postcode, setPostcode] = useState('4121');
  const [zoneId, setZoneId] = useState('brisbane-metro');
  const [vehicle, setVehicle] = useState<DeliveryVehicle>('tilt-tray');

  const primaryProduct = PRODUCTS.find((p) => p.slug === selectedSlug) || PRODUCTS[0];
  const secondaryProduct = secondSlug ? PRODUCTS.find((p) => p.slug === secondSlug) : undefined;

  const activePrimaryOption = getProductConditionOption(primaryProduct, primaryCondition);
  const activeSecondaryOption = secondaryProduct
    ? getProductConditionOption(secondaryProduct, secondaryCondition)
    : undefined;

  const estimate = useMemo(() => {
    const reqItems = [
      { slug: primaryProduct.slug, quantity: 1, condition: activePrimaryOption.id },
    ];
    if (secondaryProduct && activeSecondaryOption) {
      reqItems.push({
        slug: secondaryProduct.slug,
        quantity: 1,
        condition: activeSecondaryOption.id,
      });
    }
    return calculateAutoQuote({
      items: reqItems,
      postcode,
      zoneId,
      deliveryVehicle: vehicle,
    });
  }, [
    primaryProduct,
    activePrimaryOption.id,
    secondaryProduct,
    activeSecondaryOption,
    postcode,
    zoneId,
    vehicle,
  ]);

  const handlePrimaryProductChange = (slug: string) => {
    setSelectedSlug(slug);
    const match = PRODUCTS.find((p) => p.slug === slug);
    if (match) setPrimaryCondition(match.defaultCondition);
  };

  const handleSecondaryProductChange = (slug: string) => {
    setSecondSlug(slug);
    const match = PRODUCTS.find((p) => p.slug === slug);
    if (match) setSecondaryCondition(match.defaultCondition);
  };

  const handleLoadIntoCart = () => {
    addToCart(primaryProduct, 1, false, activePrimaryOption.id);
    if (secondaryProduct && activeSecondaryOption) {
      addToCart(secondaryProduct, 1, false, activeSecondaryOption.id);
    }
    openCart();
  };

  return (
    <div className="bg-white border border-[#E4E0D6] grid grid-cols-1 lg:grid-cols-12">
      {/* Configuration Side */}
      <div className="lg:col-span-7 p-6 sm:p-10 space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A67C52] mb-2">
            <Calculator className="w-3.5 h-3.5" />
            <span>Brisbane QLD 4121 Freight Engine</span>
          </div>
          <h3 className="font-display text-3xl font-semibold text-[#141C18]">
            Instant Delivered Price Estimator
          </h3>
          <p className="mt-2 text-sm text-[#4A544F] leading-relaxed">
            Combine up to two container models, choose Brand New or Used condition for each unit,
            and enter your Australian postcode to preview your GST-inclusive landed total.
          </p>
        </div>

        <div className="space-y-4">
          {/* Primary Container + Condition */}
          <div className="space-y-2">
            <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762]">
              Primary Container or Build
            </label>
            <select
              value={selectedSlug}
              onChange={(e) => handlePrimaryProductChange(e.target.value)}
              className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm text-[#141C18] focus:outline-none focus:border-[#141C18]"
            >
              {PRODUCTS.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.name} — from $
                  {Math.min(...p.conditionOptions.map((o) => o.price)).toLocaleString('en-AU')} Inc.
                  GST
                </option>
              ))}
            </select>

            {primaryProduct.conditionOptions.length > 1 && (
              <div className="grid grid-cols-2 gap-2">
                {primaryProduct.conditionOptions.map((opt) => {
                  const active = opt.id === activePrimaryOption.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPrimaryCondition(opt.id)}
                      className={`px-3 py-2 text-xs font-medium border flex items-center justify-between transition-colors cursor-pointer ${
                        active
                          ? 'border-[#141C18] bg-[#141C18] text-white'
                          : 'border-[#E4E0D6] bg-[#FAF9F5] text-[#4A544F] hover:border-[#141C18]'
                      }`}
                    >
                      <span className="uppercase tracking-[0.1em] text-[10px] font-semibold">
                        {opt.shortLabel}
                      </span>
                      <span className="font-mono tabular-nums">
                        ${opt.price.toLocaleString('en-AU')}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Optional Second Container + Condition */}
          <div className="space-y-2">
            <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762]">
              Optional Second Container Type (Combined Delivery Savings)
            </label>
            <select
              value={secondSlug}
              onChange={(e) => handleSecondaryProductChange(e.target.value)}
              className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-4 py-3 text-sm text-[#141C18] focus:outline-none focus:border-[#141C18]"
            >
              <option value="">Single container only</option>
              {PRODUCTS.map((p) => (
                <option key={p.id} value={p.slug}>
                  + {p.name} (from $
                  {Math.min(...p.conditionOptions.map((o) => o.price)).toLocaleString('en-AU')} Inc.
                  GST)
                </option>
              ))}
            </select>

            {secondaryProduct && secondaryProduct.conditionOptions.length > 1 && activeSecondaryOption && (
              <div className="grid grid-cols-2 gap-2">
                {secondaryProduct.conditionOptions.map((opt) => {
                  const active = opt.id === activeSecondaryOption.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSecondaryCondition(opt.id)}
                      className={`px-3 py-2 text-xs font-medium border flex items-center justify-between transition-colors cursor-pointer ${
                        active
                          ? 'border-[#141C18] bg-[#141C18] text-white'
                          : 'border-[#E4E0D6] bg-[#FAF9F5] text-[#4A544F] hover:border-[#141C18]'
                      }`}
                    >
                      <span className="uppercase tracking-[0.1em] text-[10px] font-semibold">
                        {opt.shortLabel}
                      </span>
                      <span className="font-mono tabular-nums">
                        ${opt.price.toLocaleString('en-AU')}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                Postcode
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={postcode}
                onChange={(e) => setPostcode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="4121"
                className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-3 text-sm font-mono focus:outline-none focus:border-[#141C18]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                Region Fallback
              </label>
              <select
                value={zoneId}
                onChange={(e) => setZoneId(e.target.value)}
                className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3 py-3 text-sm focus:outline-none focus:border-[#141C18]"
              >
                {SHIPPING_ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.regionLabel}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                Unloading
              </label>
              <select
                value={vehicle}
                onChange={(e) => setVehicle(e.target.value as DeliveryVehicle)}
                className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3 py-3 text-sm focus:outline-none focus:border-[#141C18]"
              >
                <option value="tilt-tray">Tilt-Tray</option>
                <option value="side-loader">Side-Loader</option>
                <option value="crane-truck">Crane / Hiab</option>
                <option value="depot-pickup">Depot Pickup</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Output Summary Side */}
      <div className="lg:col-span-5 bg-[#141C18] text-[#F7F6F2] p-6 sm:p-10 flex flex-col justify-between gap-6">
        <div className="space-y-5">
          <div className="flex items-start gap-2.5 text-xs text-[#C9C5B9]">
            <MapPin className="w-4 h-4 text-[#A67C52] shrink-0 mt-0.5" />
            <div>
              <div className="text-white font-semibold">{estimate.zone.name}</div>
              <div className="mt-0.5 text-[#9AA19C]">
                Est. transit: {estimate.zone.transitDays}
              </div>
            </div>
          </div>

          <div className="space-y-3 border-t border-white/10 pt-5 text-sm">
            {estimate.items.map((item) => (
              <div
                key={`${item.id}:${item.condition}`}
                className="flex justify-between gap-3 text-xs text-[#D8D4C9]"
              >
                <span className="truncate">
                  {item.name}{' '}
                  <span className="text-[#D7B184]">({item.conditionLabel})</span>
                </span>
                <span className="font-mono tabular-nums shrink-0">
                  ${item.lineTotalIncGst.toLocaleString('en-AU')}
                </span>
              </div>
            ))}
            <div className="flex justify-between text-[#D8D4C9] pt-2 border-t border-white/10">
              <span>Containers ({estimate.totalUnits})</span>
              <span className="font-mono tabular-nums">
                ${estimate.containerSubtotalIncGst.toLocaleString('en-AU')} AUD
              </span>
            </div>
            <div className="flex justify-between text-[#D8D4C9]">
              <span>Calculated Delivery</span>
              <span className="font-mono tabular-nums">
                {estimate.shippingIncGst === 0
                  ? 'FREE ($0)'
                  : `$${estimate.shippingIncGst.toLocaleString('en-AU')} AUD`}
              </span>
            </div>
            <div className="text-[11px] text-[#9AA19C]">{estimate.shippingBreakdown}</div>
            {estimate.vehicleUpgradeReason && (
              <div className="text-[11px] text-[#D7B184]">{estimate.vehicleUpgradeReason}</div>
            )}
            <div className="flex justify-between text-xs text-[#9AA19C] pt-1">
              <span>Includes 10% Australian GST</span>
              <span className="font-mono tabular-nums">
                ${estimate.gstAmount.toLocaleString('en-AU')} AUD
              </span>
            </div>
          </div>

          <div className="border-t border-white/15 pt-5">
            <div className="text-[11px] uppercase tracking-[0.18em] text-[#A67C52] mb-1">
              Estimated Delivered Total (Inc. GST)
            </div>
            <div className="font-mono text-4xl font-semibold text-white tabular-nums tracking-tight">
              ${estimate.totalIncGst.toLocaleString('en-AU')}{' '}
              <span className="text-sm font-sans font-normal text-[#C9C5B9]">AUD</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLoadIntoCart}
          className="w-full inline-flex items-center justify-center gap-2 bg-[#A67C52] hover:bg-[#B88B5E] text-white text-xs font-semibold uppercase tracking-[0.16em] py-4 px-5 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Selection &amp; Request Formal Quote</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
