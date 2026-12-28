import { SITE, CONTACT } from '@/config/site';
import { paymentTermsLines } from './order';
import type { Order } from './orderStore';

function cleanPhone(num: string): string {
  return String(num || '').replace(/[^0-9]/g, '');
}

/**
 * Customer-originated WhatsApp link (always opens with literal "Hi {SITE.name},").
 */
export function waLink(message: string): string {
  const phone = cleanPhone(CONTACT.whatsapp);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

/**
 * Admin-originated WhatsApp link to a customer's phone number.
 */
export function waLinkTo(customerPhone: string, message: string): string {
  let clean = cleanPhone(customerPhone);
  if (clean.startsWith('0') && clean.length === 10) {
    clean = '61' + clean.substring(1);
  }
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

/**
 * General chat hub link — customer originated, opens with "Hi {SITE.name},".
 */
export function waChatHubLink(): string {
  const msg = `Hi ${SITE.name}, I would like to enquire about shipping containers, container homes, or delivery pricing from Brisbane QLD 4121.`;
  return waLink(msg);
}

/**
 * Customer-originated multi-container quote/order request message via WhatsApp.
 */
export function waOrderLink(opts: {
  orderRef: string;
  customerName: string;
  items: { name: string; conditionLabel?: string; quantity: number; price: number }[];
  totalIncGst: number;
  shippingQuote?: number;
  shippingBreakdown?: string;
  deliveryAddress: string;
  paymentMethod: string;
}): string {
  const itemLines = opts.items
    .map(
      (i) =>
        `• ${i.quantity}x ${i.name}${i.conditionLabel ? ` [${i.conditionLabel}]` : ''} ($${(i.price * i.quantity).toLocaleString('en-AU')} Inc. GST)`
    )
    .join('\n');

  const deliveryLine =
    opts.shippingQuote !== undefined
      ? opts.shippingQuote === 0
        ? 'Delivery: FREE Brisbane Depot Pickup ($0)'
        : `Calculated Delivery: $${opts.shippingQuote.toLocaleString('en-AU')} AUD Inc. GST${opts.shippingBreakdown ? ` (${opts.shippingBreakdown})` : ''}`
      : '';

  const msg = `Hi ${SITE.name}, I just submitted a multi-container quote request on your website:

Quote Reference: #${opts.orderRef}
Name: ${opts.customerName}
Delivery Destination: ${opts.deliveryAddress}
Preferred Payment: ${opts.paymentMethod}

Selected Containers:
${itemLines}

${deliveryLine}
Total Delivered Price (Inc. GST): $${Math.round(opts.totalIncGst).toLocaleString('en-AU')} AUD

Please confirm stock allocation and dispatch timing.`;

  return waLink(msg);
}

/**
 * Admin-originated WhatsApp full delivered quote message (opens with bold "*{SITE.name}*").
 */
export function waAdminQuoteMessage(order: Order): string {
  const itemsText = (order.items || [])
    .map(
      (i) =>
        `• ${i.quantity}x ${i.name}${i.conditionLabel ? ` [${i.conditionLabel}]` : ''} — $${(i.price * i.quantity).toLocaleString('en-AU')} AUD Inc. GST`
    )
    .join('\n');

  const location = [
    order.customer.address,
    order.customer.suburb,
    order.customer.state,
    order.customer.postcode,
  ]
    .filter(Boolean)
    .join(', ');

  return `*${SITE.name}* — Formal Delivered Quote

Hi ${order.customer.name},

Here is your complete delivered quote for Reference *#${order.id}*:

${itemsText}

Delivery Destination: ${location}
Delivery (${order.shippingBreakdown || order.customer.deliveryType}): ${order.shippingQuote === 0 ? 'FREE Depot Pickup' : `$${order.shippingQuote.toLocaleString('en-AU')} AUD Inc. GST`}
Includes 10% Australian GST: $${Math.round(order.gstAmount).toLocaleString('en-AU')} AUD
*Total Delivered Price: $${Math.round(order.totalIncGst).toLocaleString('en-AU')} AUD Inc. GST*

Reply YES to proceed and we will send your GST Tax Invoice & payment details immediately.`;
}

/**
 * Admin-originated WhatsApp message containing payment details (opens with bold "*{SITE.name}*").
 */
export function waPaymentDetailsMessage(opts: {
  orderRef: string;
  customerName: string;
  amountStr: string;
  openingText: string;
  parsedFields: { label: string; value: string }[];
  closingText: string;
  copyPageUrl: string;
}): string {
  const fieldsText = opts.parsedFields
    .map((f) => `${f.label}: ${f.value}`)
    .join('\n');

  const terms = paymentTermsLines(opts.orderRef)
    .map((t) => `• ${t}`)
    .join('\n');

  return `*${SITE.name}* — Payment Details

Hi ${opts.customerName},

${opts.openingText}

Quote / Order Reference: #${opts.orderRef}
Total Delivered Payable: *${opts.amountStr}*

--- PAYMENT DETAILS ---
${fieldsText}

Tap to view & copy online:
${opts.copyPageUrl}

${opts.closingText}

Terms & Conditions:
${terms}`;
}

/**
 * Customer-originated payment confirmation message (opens with literal "Hi {SITE.name},").
 */
export function waPaymentConfirmationLink(orderRef: string, amountStr: string): string {
  const msg = `Hi ${SITE.name}, I have completed payment for Quote/Order #${orderRef} (${amountStr}). I am sending my transfer receipt here to confirm dispatch.`;
  return waLink(msg);
}
