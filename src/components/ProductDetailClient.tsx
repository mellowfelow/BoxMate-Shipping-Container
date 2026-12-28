'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Check,
  Plus,
  Minus,
  ShoppingBag,
  Truck,
  ShieldCheck,
  MapPin,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import {
  ConditionChoice,
  Product,
  PRODUCTS,
  SITE,
  getProductConditionOption,
} from '@/config/site';
import { calculateAutoQuote, DeliveryVehicle } from '@/lib/shipping';
import SmartImage from './SmartImage';
import ProductCard from './ProductCard';
import { useCart } from './CartContext';

interface ProductDetailClientProps {
  product: Product;
  categoryName?: string;
}

export default function ProductDetailClient({
  product,
  categoryName,
}: ProductDetailClientProps) {
  const { addToCart, openCart } = useCart();
  const [activeImage, setActiveImage] = useState(0);
  const [selectedCondition, setSelectedCondition] = useState<ConditionChoice>(
    product.defaultCondition
  );
  const [qty, setQty] = useState(1);
  const [postcode, setPostcode] = useState('4121');
  const [vehicle, setVehicle] = useState<DeliveryVehicle>(
    product.lengthFt === 40 || product.shippingClass === 'pool' || product.shippingClass === 'home'
      ? 'side-loader'
      : 'tilt-tray'
  );
  const [addedFeedback, setAddedFeedback] = useState(false);

  const activeOption = getProductConditionOption(product, selectedCondition);

  const deliveryPreview = useMemo(() => {
    return calculateAutoQuote({
      items: [{ slug: product.slug, quantity: qty, condition: activeOption.id }],
      postcode,
      deliveryVehicle: vehicle,
    });
  }, [product.slug, qty, activeOption.id, postcode, vehicle]);

  const relatedProducts = useMemo(() => {
    const sameCat = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id);
    const others = PRODUCTS.filter((p) => p.category !== product.category);
    return [...sameCat, ...others].slice(0, 3);
  }, [product.category, product.id]);

  const handleAddOnly = () => {
    addToCart(product, qty, false, activeOption.id);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
  };

  const handleRequestQuoteNow = () => {
    addToCart(product, qty, true, activeOption.id);
  };

  const specEntries = [
    { label: 'Selected Condition', value: activeOption.label },
    { label: 'External Dimensions', value: product.specs.externalDims },
    { label: 'Internal Dimensions', value: product.specs.internalDims },
    { label: 'Tare Weight', value: product.specs.tareWeight },
    { label: 'Payload / Rating', value: product.specs.maxPayload },
    { label: 'Floor Area / Volume', value: product.specs.cubicCapacity },
    { label: 'Flooring Specification', value: product.specs.floorType },
    { label: 'Structural Construction', value: product.specs.material },
    { label: 'Doors & Openings', value: product.specs.doors },
  ];

  return (
    <div className="space-y-20">
      {/* Main 2-Column Editorial Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Sticky Left Architectural Gallery */}
        <div className="lg:col-span-7 lg:sticky lg:top-28 space-y-4">
          <div className="relative aspect-[4/3] w-full bg-[#ECE9E1] border border-[#E4E0D6] overflow-hidden">
            <SmartImage
              src={product.images[activeImage] || product.images[0]}
              alt={product.name}
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
            />
            {product.badge && (
              <span className="absolute top-4 left-4 bg-[#141C18]/90 text-[#F7F6F2] text-[10px] font-semibold uppercase tracking-[0.18em] px-3 py-1.5">
                {product.badge}
              </span>
            )}
            {product.isHighCube && (
              <span className="absolute bottom-4 left-4 bg-[#F7F6F2]/95 text-[#141C18] border border-[#D8D3C6] text-[11px] font-mono font-semibold uppercase tracking-[0.14em] px-3 py-1">
                High Cube · 2.90m External Height
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`relative aspect-[4/3] overflow-hidden border transition-colors cursor-pointer ${
                    activeImage === idx
                      ? 'border-[#141C18] ring-1 ring-[#141C18]'
                      : 'border-[#E4E0D6] opacity-75 hover:opacity-100'
                  }`}
                >
                  <SmartImage src={img} alt={`${product.name} view ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}

          {/* Architectural Highlights */}
          <div className="bg-white border border-[#E4E0D6] p-6 sm:p-8 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
              Key Engineering &amp; Finish Highlights
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm text-[#353D39]">
              {product.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#A67C52] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Purchase, Condition Selection, Delivery Estimator & Quote Module */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E4E0D6] p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A67C52]">
                <span>{categoryName || activeOption.label}</span>
                <span className="font-mono text-[#787F7A]">{product.sku}</span>
              </div>

              <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#141C18] leading-tight">
                {product.name}
              </h1>

              <p className="mt-3 text-sm text-[#4A544F] leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Universal New vs Used Condition Selector */}
            {product.conditionOptions.length > 1 && (
              <div className="pt-5 border-t border-[#EFECE4] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#141C18]">
                    Choose Container Condition
                  </span>
                  <span className="text-[11px] text-[#787F7A]">All prices Inc. GST</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {product.conditionOptions.map((opt) => {
                    const isSelected = opt.id === activeOption.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedCondition(opt.id)}
                        className={`p-3.5 text-left border transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#141C18] bg-[#141C18] text-[#F7F6F2]'
                            : 'border-[#D8D3C6] bg-[#FAF9F5] text-[#141C18] hover:border-[#141C18]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                            {opt.shortLabel}
                          </span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-[#D7B184] shrink-0" />}
                        </div>
                        <div
                          className={`font-mono text-lg font-semibold tabular-nums mt-1 ${
                            isSelected ? 'text-white' : 'text-[#141C18]'
                          }`}
                        >
                          ${opt.price.toLocaleString('en-AU')}{' '}
                          <span className="text-[10px] font-sans font-normal opacity-75">AUD</span>
                        </div>
                        {opt.note && (
                          <div
                            className={`text-[11px] mt-1 leading-snug ${
                              isSelected ? 'text-[#C9C5B9]' : 'text-[#5E6762]'
                            }`}
                          >
                            {opt.note}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Price Block */}
            <div className="pt-5 border-t border-[#EFECE4] flex items-baseline justify-between flex-wrap gap-2">
              <div>
                <div className="font-mono text-3xl sm:text-4xl font-semibold text-[#141C18] tabular-nums tracking-tight">
                  ${activeOption.price.toLocaleString('en-AU')}
                </div>
                <div className="text-xs text-[#6B736E] mt-1">
                  AUD · Includes 10% Australian GST · {activeOption.label}
                </div>
              </div>
              <span className="text-xs font-medium text-[#2E593F] uppercase tracking-[0.12em]">
                {product.leadTime}
              </span>
            </div>

            {/* Quantity Selector & Actions */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5E6762]">
                  Quantity
                </span>
                <div className="flex items-center border border-[#D8D3C6] bg-[#FAF9F5]">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-2.5 hover:bg-[#EFECE4] cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-5 font-mono text-sm font-semibold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(25, q + 1))}
                    className="p-2.5 hover:bg-[#EFECE4] cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleAddOnly}
                  className={`inline-flex items-center justify-center gap-2 border text-xs font-semibold uppercase tracking-[0.14em] py-4 px-4 transition-colors cursor-pointer ${
                    addedFeedback
                      ? 'border-[#2E593F] bg-[#2E593F] text-white'
                      : 'border-[#141C18] text-[#141C18] hover:bg-[#141C18] hover:text-white'
                  }`}
                >
                  {addedFeedback ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  <span>{addedFeedback ? 'Added to Cart' : 'Add to Cart'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleRequestQuoteNow}
                  className="inline-flex items-center justify-center gap-2 bg-[#141C18] hover:bg-[#A67C52] text-white text-xs font-semibold uppercase tracking-[0.14em] py-4 px-4 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Request Full Quote</span>
                </button>
              </div>

              <button
                type="button"
                onClick={openCart}
                className="w-full text-center text-xs text-[#6B736E] hover:text-[#141C18] pt-1 cursor-pointer"
              >
                Need 2+ different container types or both New &amp; Used units? Add each to your
                Quote Cart for combined delivery pricing.
              </button>
            </div>
          </div>

          {/* Live Postcode Delivery Estimator on Product Page */}
          <div className="bg-[#FAF9F5] border border-[#E4E0D6] p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18]">
              <Truck className="w-4 h-4 text-[#A67C52]" />
              <span>Estimate Delivery from Brisbane QLD 4121</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1">
                  Your Postcode
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={postcode}
                  onChange={(e) => setPostcode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="w-full border border-[#D8D3C6] bg-white px-3 py-2 text-sm font-mono focus:outline-none focus:border-[#141C18]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1">
                  Unloading
                </label>
                <select
                  value={vehicle}
                  onChange={(e) => setVehicle(e.target.value as DeliveryVehicle)}
                  className="w-full border border-[#D8D3C6] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#141C18]"
                >
                  <option value="tilt-tray">Tilt-Tray</option>
                  <option value="side-loader">Side-Loader</option>
                  <option value="crane-truck">Crane / Hiab</option>
                  <option value="depot-pickup">Depot Pickup ($0)</option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E4E0D6] space-y-1.5 text-sm">
              <div className="flex items-center gap-1.5 text-xs text-[#4A544F]">
                <MapPin className="w-3.5 h-3.5 text-[#A67C52]" />
                <span>{deliveryPreview.zone.name}</span>
              </div>
              <div className="flex justify-between text-[#4A544F]">
                <span>
                  {qty}× {activeOption.shortLabel} ({product.lengthFt}ft)
                </span>
                <span className="font-mono font-semibold text-[#141C18] tabular-nums">
                  ${deliveryPreview.containerSubtotalIncGst.toLocaleString('en-AU')} AUD
                </span>
              </div>
              <div className="flex justify-between text-[#4A544F]">
                <span>Estimated Delivery ({deliveryPreview.zone.transitDays})</span>
                <span className="font-mono font-semibold text-[#141C18] tabular-nums">
                  {deliveryPreview.shippingIncGst === 0
                    ? 'FREE ($0)'
                    : `$${deliveryPreview.shippingIncGst.toLocaleString('en-AU')} AUD`}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-[#141C18] pt-2 border-t border-[#E4E0D6]">
                <span>Estimated Landed Total (Inc. GST)</span>
                <span className="font-mono tabular-nums">
                  ${deliveryPreview.totalIncGst.toLocaleString('en-AU')} AUD
                </span>
              </div>
            </div>
          </div>

          {/* Australian Company Verification Strip */}
          <div className="bg-white border border-[#E4E0D6] p-5 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#A67C52] shrink-0 mt-0.5" />
              <div className="text-xs text-[#4A544F]">
                <div className="font-semibold text-[#141C18]">{SITE.legalEntity}</div>
                <div className="font-mono mt-0.5">ABN {SITE.abn} · GST Registered</div>
              </div>
            </div>
            <a
              href={SITE.abrUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A67C52] hover:text-[#141C18] shrink-0"
            >
              <span>Verify on ABR</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Full ISO Technical Specifications Table */}
      <section className="bg-white border border-[#E4E0D6] p-6 sm:p-10">
        <div className="mb-6">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
            Technical Data Sheet
          </div>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#141C18]">
            Complete Specifications — {product.name}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 divide-y md:divide-y-0 border-t border-[#E4E0D6]">
          {specEntries.map((row) => (
            <div
              key={row.label}
              className="py-4 border-b border-[#EFECE4] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
            >
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6B736E]">
                {row.label}
              </span>
              <span className="text-sm font-medium text-[#141C18] sm:text-right font-mono">
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Related Containers (Add Multiple Types to One Quote) */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
              Pair &amp; Save on Delivery
            </div>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#141C18]">
              Combine With Another Container
            </h2>
          </div>
          <Link
            href="/shop/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#141C18] hover:text-[#A67C52]"
          >
            <span>View Full Collection</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {relatedProducts.map((rel) => (
            <ProductCard key={rel.id} product={rel} />
          ))}
        </div>
      </section>
    </div>
  );
}
