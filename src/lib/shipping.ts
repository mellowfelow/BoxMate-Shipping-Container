import {
  ConditionChoice,
  getProductConditionOption,
  ORDER_RULES,
  PRODUCTS,
  Product,
  SHIPPING_ZONES,
  ShippingZone,
} from '@/config/site';

export type DeliveryVehicle = 'tilt-tray' | 'side-loader' | 'crane-truck' | 'depot-pickup';

export interface QuoteCartInputItem {
  id?: string;
  slug?: string;
  name?: string;
  condition?: ConditionChoice;
  quantity: number;
  price?: number;
  category?: string;
  lengthFt?: 10 | 20 | 40;
  shippingClass?: 'standard' | 'oversize' | 'pool' | 'home';
}

export interface PricedQuoteItem {
  id: string;
  slug: string;
  sku: string;
  name: string;
  condition: ConditionChoice;
  conditionLabel: string;
  category: string;
  size: string;
  lengthFt: 10 | 20 | 40;
  shippingClass: 'standard' | 'oversize' | 'pool' | 'home';
  quantity: number;
  unitPriceIncGst: number;
  lineTotalIncGst: number;
}

export interface AutoQuoteCalculation {
  items: PricedQuoteItem[];
  totalUnits: number;
  zone: ShippingZone;
  resolvedPostcode: string;
  requestedVehicle: DeliveryVehicle;
  effectiveVehicle: DeliveryVehicle;
  vehicleUpgradeReason: string | null;
  containerSubtotalIncGst: number;
  discountRate: number;
  discountAmountIncGst: number;
  shippingIncGst: number;
  shippingBreakdown: string;
  totalIncGst: number;
  subtotalExGst: number;
  gstAmount: number;
}

/**
 * Resolve an Australian 4-digit postcode to a Brisbane QLD 4121 dispatch shipping zone.
 */
export function detectZoneFromPostcode(postcodeRaw?: string, stateRaw?: string): ShippingZone | null {
  const digits = String(postcodeRaw || '').replace(/\D/g, '');
  if (digits.length === 4) {
    const num = parseInt(digits, 10);
    if ((num >= 4000 && num <= 4209) || (num >= 4300 && num <= 4306) || (num >= 4500 && num <= 4521)) {
      return SHIPPING_ZONES.find((z) => z.id === 'brisbane-metro') || SHIPPING_ZONES[0];
    }
    if ((num >= 4210 && num <= 4299) || (num >= 4307 && num <= 4399) || (num >= 4550 && num <= 4575)) {
      return SHIPPING_ZONES.find((z) => z.id === 'se-qld-coast') || SHIPPING_ZONES[1];
    }
    if (num >= 4000 && num <= 4999) {
      return SHIPPING_ZONES.find((z) => z.id === 'regional-qld') || SHIPPING_ZONES[2];
    }
    if ((num >= 2000 && num <= 2999) || (num >= 200 && num <= 299)) {
      return SHIPPING_ZONES.find((z) => z.id === 'nsw-metro') || SHIPPING_ZONES[3];
    }
    if (num >= 3000 && num <= 3999) {
      return SHIPPING_ZONES.find((z) => z.id === 'vic-metro') || SHIPPING_ZONES[4];
    }
    if (num >= 5000 && num <= 5799) {
      return SHIPPING_ZONES.find((z) => z.id === 'sa-metro') || SHIPPING_ZONES[5];
    }
    if ((num >= 6000 && num <= 7999) || (num >= 800 && num <= 999)) {
      return SHIPPING_ZONES.find((z) => z.id === 'wa-nt-tas') || SHIPPING_ZONES[6];
    }
  }

  const st = String(stateRaw || '').trim().toUpperCase();
  if (st === 'NSW' || st === 'ACT') return SHIPPING_ZONES.find((z) => z.id === 'nsw-metro') || null;
  if (st === 'VIC') return SHIPPING_ZONES.find((z) => z.id === 'vic-metro') || null;
  if (st === 'SA') return SHIPPING_ZONES.find((z) => z.id === 'sa-metro') || null;
  if (st === 'WA' || st === 'NT' || st === 'TAS') return SHIPPING_ZONES.find((z) => z.id === 'wa-nt-tas') || null;
  if (st === 'QLD') return SHIPPING_ZONES.find((z) => z.id === 'brisbane-metro') || null;

  return null;
}

export function resolveProductFromCatalog(input: QuoteCartInputItem): Product | undefined {
  if (input.slug) {
    const bySlug = PRODUCTS.find((p) => p.slug === input.slug);
    if (bySlug) return bySlug;
  }
  if (input.id) {
    const byId = PRODUCTS.find((p) => p.id === input.id);
    if (byId) return byId;
  }
  if (input.name) {
    const norm = input.name.trim().toLowerCase();
    return PRODUCTS.find((p) => p.name.toLowerCase() === norm);
  }
  return undefined;
}

/**
 * Authoritative multi-container + condition (New/Used) + location-based shipping & GST calculator.
 */
export function calculateAutoQuote(params: {
  items: QuoteCartInputItem[];
  zoneId?: string;
  postcode?: string;
  state?: string;
  deliveryVehicle?: DeliveryVehicle;
  paymentMethod?: string;
}): AutoQuoteCalculation {
  const safeItems: PricedQuoteItem[] = [];

  for (const raw of params.items || []) {
    const qty = Math.max(1, Math.min(25, Math.floor(Number(raw.quantity) || 1)));
    const catalog = resolveProductFromCatalog(raw);
    if (catalog) {
      const condOpt = getProductConditionOption(catalog, raw.condition);
      safeItems.push({
        id: catalog.id,
        slug: catalog.slug,
        sku: `${catalog.sku}-${condOpt.id.toUpperCase()}`,
        name: catalog.name,
        condition: condOpt.id,
        conditionLabel: condOpt.label,
        category: catalog.category,
        size: catalog.size,
        lengthFt: catalog.lengthFt,
        shippingClass: catalog.shippingClass,
        quantity: qty,
        unitPriceIncGst: condOpt.price,
        lineTotalIncGst: condOpt.price * qty,
      });
    } else if (raw.name && Number(raw.price) > 0) {
      const fallbackPrice = Math.round(Number(raw.price));
      const cond: ConditionChoice = raw.condition === 'used' ? 'used' : 'new';
      safeItems.push({
        id: raw.id || 'custom-unit',
        slug: raw.slug || 'custom-container',
        sku: `BM-CUSTOM-${cond.toUpperCase()}`,
        name: String(raw.name).slice(0, 120),
        condition: cond,
        conditionLabel: cond === 'used' ? 'Used (Cargo Worthy)' : 'Brand New (Single Trip)',
        category: raw.category || 'site-offices-modifications',
        size: raw.lengthFt === 40 ? '40ft Custom' : '20ft Custom',
        lengthFt: raw.lengthFt || 20,
        shippingClass: raw.shippingClass || 'standard',
        quantity: qty,
        unitPriceIncGst: fallbackPrice,
        lineTotalIncGst: fallbackPrice * qty,
      });
    }
  }

  let zone: ShippingZone;
  if (params.deliveryVehicle === 'depot-pickup' || params.zoneId === 'depot-pickup') {
    zone = SHIPPING_ZONES.find((z) => z.id === 'depot-pickup') || SHIPPING_ZONES[SHIPPING_ZONES.length - 1];
  } else {
    const fromPostcode = detectZoneFromPostcode(params.postcode, params.state);
    const fromZoneId = params.zoneId ? SHIPPING_ZONES.find((z) => z.id === params.zoneId) : undefined;
    zone = fromPostcode || fromZoneId || SHIPPING_ZONES[0];
  }

  const requestedVehicle: DeliveryVehicle =
    zone.id === 'depot-pickup' ? 'depot-pickup' : params.deliveryVehicle || 'tilt-tray';

  const has40ft = safeItems.some((i) => i.lengthFt === 40);
  const hasPoolOrHome = safeItems.some((i) => i.shippingClass === 'pool' || i.shippingClass === 'home');

  let effectiveVehicle: DeliveryVehicle = requestedVehicle;
  let vehicleUpgradeReason: string | null = null;

  if (zone.id !== 'depot-pickup') {
    if (has40ft && requestedVehicle === 'tilt-tray') {
      effectiveVehicle = 'side-loader';
      vehicleUpgradeReason = 'Auto-upgraded to Side-Loader (required for 40ft units)';
    } else if (hasPoolOrHome && requestedVehicle === 'tilt-tray') {
      effectiveVehicle = 'side-loader';
      vehicleUpgradeReason = 'Auto-upgraded to Side-Loader / Crane handling for Container Home or Pool';
    }
  }

  let countSmall = 0;
  let countLarge = 0;
  let countSpecialty = 0;

  for (const item of safeItems) {
    if (item.lengthFt === 40) {
      countLarge += item.quantity;
    } else {
      countSmall += item.quantity;
    }
    if (item.shippingClass === 'pool' || item.shippingClass === 'home') {
      countSpecialty += item.quantity;
    }
  }

  const totalUnits = countSmall + countLarge;
  let shippingIncGst = 0;
  let shippingBreakdown = '';

  if (zone.id === 'depot-pickup' || totalUnits === 0) {
    shippingIncGst = 0;
    shippingBreakdown = 'Free Brisbane QLD 4121 Depot Collection ($0)';
  } else {
    const pairedSmallRuns = Math.floor(countSmall / 2);
    const singleSmallRuns = countSmall % 2;

    const rateSingleSmall =
      effectiveVehicle === 'tilt-tray'
        ? zone.baseRate20ft
        : Math.round(zone.baseRate20ft * 1.25);
    const ratePairedSmall = Math.round(zone.baseRate40ft * 1.15);
    const rateLarge = zone.baseRate40ft;

    const baseTransport =
      pairedSmallRuns * ratePairedSmall +
      singleSmallRuns * rateSingleSmall +
      countLarge * rateLarge;

    const craneAdd =
      effectiveVehicle === 'crane-truck'
        ? zone.craneSurcharge * Math.max(1, countLarge + pairedSmallRuns + singleSmallRuns)
        : 0;

    const specialtyRigging = countSpecialty > 0 ? 220 * countSpecialty : 0;

    shippingIncGst = Math.round(baseTransport + craneAdd + specialtyRigging);

    const parts: string[] = [];
    if (countLarge > 0) parts.push(`${countLarge}× 40ft run`);
    if (pairedSmallRuns > 0) parts.push(`${pairedSmallRuns}× combined twin-20ft run`);
    if (singleSmallRuns > 0) parts.push(`${singleSmallRuns}× 10ft/20ft run`);
    if (craneAdd > 0) parts.push('Crane/Hiab lift');
    if (specialtyRigging > 0) parts.push('Architectural/Pool rigging');

    shippingBreakdown = `${zone.regionLabel} · ${formatVehicleLabel(effectiveVehicle)} (${parts.join(' + ')})`;
  }

  const containerSubtotalIncGst = safeItems.reduce((sum, i) => sum + i.lineTotalIncGst, 0);
  const discountRate = params.paymentMethod === 'crypto' ? ORDER_RULES.altPaymentDiscount / 100 : 0;
  const discountAmountIncGst = Math.round(containerSubtotalIncGst * discountRate);

  const totalIncGst = Math.max(0, containerSubtotalIncGst - discountAmountIncGst + shippingIncGst);
  const gstAmount = Math.round(totalIncGst / 11);
  const subtotalExGst = totalIncGst - gstAmount;

  return {
    items: safeItems,
    totalUnits,
    zone,
    resolvedPostcode: String(params.postcode || '').replace(/\D/g, '').slice(0, 4),
    requestedVehicle,
    effectiveVehicle,
    vehicleUpgradeReason,
    containerSubtotalIncGst,
    discountRate,
    discountAmountIncGst,
    shippingIncGst,
    shippingBreakdown,
    totalIncGst,
    subtotalExGst,
    gstAmount,
  };
}

export function formatVehicleLabel(vehicle: DeliveryVehicle | string): string {
  switch (vehicle) {
    case 'tilt-tray':
      return 'Tilt-Tray Delivery';
    case 'side-loader':
      return 'Side-Loader Truck';
    case 'crane-truck':
      return 'Crane / Hiab Placement';
    case 'depot-pickup':
      return 'Brisbane Depot Self-Pickup';
    default:
      return 'Standard Transport';
  }
}
