import { REPLY, SITE, CONTACT } from '@/config/site';
import type { Order } from '@/lib/orderStore';

export function escapeHtml(str: string): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function fmtAud(amount: number): string {
  return `$${Math.round(amount || 0).toLocaleString('en-AU')} AUD`;
}

/**
 * Mandatory LIGHT HTML email shell — white body, deep brand header band, brand colour as accent only.
 * Reads exclusively from REPLY.brand config (zero hardcoded per-brand hex).
 */
export function shell(opts: {
  eyebrow: string;
  title: string;
  meta?: string;
  bodyHtml: string;
}): string {
  const primaryAccent = REPLY.brand.primary;
  const headerDark = REPLY.brand.headerDark;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(opts.title)}</title>
</head>
<body style="margin:0; padding:0; background-color:#F4F3EE; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1E2420; -webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color:#F4F3EE; padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width:620px; background-color:#FFFFFF; border-radius:10px; overflow:hidden; border:1px solid #E5E2D9;">
          <tr>
            <td style="background-color:${headerDark}; padding:30px 28px; text-align:left;">
              <div style="color:${primaryAccent}; font-size:11px; font-weight:700; letter-spacing:2px; text-transform:uppercase; margin-bottom:8px;">
                ${escapeHtml(opts.eyebrow)}
              </div>
              <h1 style="color:#FFFFFF; font-size:23px; font-weight:700; margin:0; line-height:1.25; font-family:Georgia, 'Times New Roman', serif;">
                ${escapeHtml(opts.title)}
              </h1>
              ${
                opts.meta
                  ? `<div style="color:#C9C5B9; font-size:13px; margin-top:8px;">${escapeHtml(opts.meta)}</div>`
                  : ''
              }
            </td>
          </tr>
          <tr>
            <td style="background-color:${primaryAccent}; height:3px; font-size:0; line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:30px 28px; color:#1E2420; font-size:15px; line-height:1.65; background-color:#FFFFFF;">
              ${opts.bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color:#FAF9F5; padding:22px 28px; border-top:1px solid #E5E2D9; text-align:center; color:#646B66; font-size:12px; line-height:1.6;">
              <strong style="color:${headerDark};">${escapeHtml(SITE.name)}</strong><br>
              ${escapeHtml(REPLY.headerTagline)}<br>
              ${escapeHtml(REPLY.dispatchLine)}<br>
              Questions? Reply directly or email <a href="mailto:${CONTACT.email}" style="color:${primaryAccent}; text-decoration:none; font-weight:600;">${CONTACT.email}</a> · Call <strong>${CONTACT.phone}</strong>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

export function field(label: string, valueHtml: string, marginBottom = 14): string {
  return `
    <div style="margin-bottom:${marginBottom}px;">
      <div style="font-size:11px; font-weight:700; color:#646B66; text-transform:uppercase; letter-spacing:0.8px; margin-bottom:3px;">
        ${escapeHtml(label)}
      </div>
      <div style="font-size:14px; color:#141C18; font-weight:600;">
        ${valueHtml}
      </div>
    </div>
  `;
}

export function callout(innerHtml: string): string {
  const primaryAccent = REPLY.brand.primary;
  return `
    <div style="background-color:#FAF8F3; border:1px solid #E5DFD2; border-top:3px solid ${primaryAccent}; border-radius:6px; padding:16px 18px; margin:20px 0; color:#2C332F; font-size:14px; line-height:1.6;">
      ${innerHtml}
    </div>
  `;
}

export function button(href: string, text: string): string {
  const headerDark = REPLY.brand.headerDark;
  return `
    <div style="margin:24px 0; text-align:center;">
      <a href="${href}" target="_blank" style="display:inline-block; background-color:${headerDark}; color:#FFFFFF; font-weight:700; font-size:14px; letter-spacing:0.4px; padding:13px 28px; border-radius:6px; text-decoration:none;">
        ${escapeHtml(text)} &rarr;
      </a>
    </div>
  `;
}

/**
 * Full automated delivered quote email — sent unconditionally on every quote/order submission
 * (whether web or WhatsApp), carrying complete itemized container pricing, location-calculated
 * shipping from Brisbane QLD 4121, 10% Australian GST breakdown, and final total payable.
 */
export function automatedFullQuoteEmail(order: Order): string {
  const primaryAccent = REPLY.brand.primary;
  const headerDark = REPLY.brand.headerDark;

  const itemsRows = (order.items || [])
    .map(
      (item) => `
      <tr>
        <td style="padding:11px 0; border-bottom:1px solid #E5E2D9;">
          <div style="font-weight:700; color:#141C18;">${escapeHtml(item.name)}</div>
          <div style="font-size:12px; color:#646B66;">${[item.conditionLabel, item.size].filter(Boolean).map((s) => escapeHtml(String(s))).join(' · ')}</div>
        </td>
        <td style="padding:11px 8px; border-bottom:1px solid #E5E2D9; text-align:center; font-weight:600; color:#141C18;">${item.quantity}</td>
        <td style="padding:11px 0; border-bottom:1px solid #E5E2D9; text-align:right; font-weight:700; color:#141C18;">${fmtAud(item.price * item.quantity)}</td>
      </tr>`
    )
    .join('');

  const deliveryLocation = [
    order.customer.address,
    order.customer.suburb,
    order.customer.state,
    order.customer.postcode,
  ]
    .filter(Boolean)
    .map((s) => escapeHtml(String(s)))
    .join(', ');

  const containerSubtotal =
    order.containerSubtotalIncGst ??
    (order.items || []).reduce((acc, i) => acc + i.price * i.quantity, 0);

  const discountRow =
    order.discountAmountIncGst && order.discountAmountIncGst > 0
      ? `<tr>
          <td style="padding:6px 0; color:#2E6F40; font-size:14px;">Digital Settlement Discount (2%)</td>
          <td style="padding:6px 0; text-align:right; color:#2E6F40; font-weight:700; font-size:14px;">-${fmtAud(order.discountAmountIncGst)}</td>
        </tr>`
      : '';

  const body = `
    <p style="margin-top:0;">Dear <strong>${escapeHtml(order.customer.name)}</strong>,</p>
    <p>Thank you for your quote request with <strong>${escapeHtml(SITE.name)}</strong>. Based on your selected container(s) and delivery location, our Brisbane QLD 4121 logistics system has calculated your complete delivered price below.</p>

    <div style="background-color:#FAF9F5; border:1px solid #E5E2D9; border-radius:8px; padding:20px; margin:22px 0;">
      <div style="font-size:11px; font-weight:700; color:${primaryAccent}; text-transform:uppercase; letter-spacing:1.4px; margin-bottom:10px;">
        Formal Delivered Quote · Ref #${escapeHtml(order.id)}
      </div>
      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-size:14px; color:#1E2420;">
        <thead>
          <tr style="border-bottom:2px solid #D8D4C7; color:#646B66; font-size:11px; text-transform:uppercase; letter-spacing:0.6px;">
            <th align="left" style="padding-bottom:8px;">Container Specification</th>
            <th align="center" style="padding-bottom:8px;">Qty</th>
            <th align="right" style="padding-bottom:8px;">Line Total (Inc. GST)</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRows}
        </tbody>
      </table>

      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-top:14px; border-top:1px solid #D8D4C7; padding-top:10px;">
        <tr>
          <td style="padding:6px 0; color:#4A524D; font-size:14px;">Container Subtotal (Inc. GST)</td>
          <td style="padding:6px 0; text-align:right; font-weight:600; color:#141C18; font-size:14px;">${fmtAud(containerSubtotal)}</td>
        </tr>
        ${discountRow}
        <tr>
          <td style="padding:6px 0; color:#4A524D; font-size:14px;">
            Calculated Delivery ex Brisbane QLD 4121<br>
            <span style="font-size:12px; color:#646B66;">${escapeHtml(order.shippingBreakdown || order.customer.deliveryZone || order.customer.deliveryType)}</span>
          </td>
          <td style="padding:6px 0; text-align:right; font-weight:600; color:#141C18; font-size:14px; vertical-align:top;">
            ${order.shippingQuote === 0 ? 'FREE Pickup ($0)' : fmtAud(order.shippingQuote)}
          </td>
        </tr>
        <tr>
          <td style="padding:6px 0; color:#646B66; font-size:13px;">Subtotal Ex. GST</td>
          <td style="padding:6px 0; text-align:right; color:#646B66; font-size:13px;">${fmtAud(order.subtotalExGst)}</td>
        </tr>
        <tr>
          <td style="padding:6px 0; color:#646B66; font-size:13px;">Australian GST Included (10%)</td>
          <td style="padding:6px 0; text-align:right; color:#646B66; font-size:13px;">${fmtAud(order.gstAmount)}</td>
        </tr>
        <tr>
          <td style="padding:12px 0 4px; border-top:2px solid ${headerDark}; font-size:16px; font-weight:800; color:${headerDark};">
            Total Delivered Price (Inc. GST)
          </td>
          <td style="padding:12px 0 4px; border-top:2px solid ${headerDark}; text-align:right; font-size:20px; font-weight:800; color:${headerDark};">
            ${fmtAud(order.totalIncGst)}
          </td>
        </tr>
      </table>
    </div>

    ${field('Delivery Destination', deliveryLocation)}
    ${field('Transport Configuration', escapeHtml(order.customer.deliveryType) + (order.vehicleUpgradeReason ? ` — ${escapeHtml(order.vehicleUpgradeReason)}` : ''))}
    ${field('Preferred Settlement Method', escapeHtml(order.paymentMethod))}
    ${order.customer.notes ? field('Site Access & Placement Notes', escapeHtml(order.customer.notes)) : ''}

    ${callout(`
      <strong style="color:${headerDark}; display:block; margin-bottom:4px;">Next Step — Accept &amp; Lock In Dispatch</strong>
      This delivered quote is valid for 7 days. Our Brisbane dispatch specialist will follow up shortly with your official GST Tax Invoice and payment instructions so you can secure your stock allocation and preferred delivery window.
    `)}

    <p style="font-size:13px; color:#646B66; margin-bottom:0;">
      To accept immediately or adjust your delivery placement details, reply directly to this email quoting <strong>#${escapeHtml(order.id)}</strong> or call <strong>${CONTACT.phone}</strong>.
    </p>
  `;

  return shell({
    eyebrow: 'Automated Delivered Quote',
    title: `Complete Container Quote #${order.id}`,
    meta: `Issued ${new Date(order.createdAt).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })} · Total Delivered: ${fmtAud(order.totalIncGst)}`,
    bodyHtml: body,
  });
}

// Keep alias for backwards compatibility across callers
export const orderConfirmationEmail = automatedFullQuoteEmail;

export function paymentDetailsEmail(opts: {
  orderRef: string;
  customerName: string;
  amountStr: string;
  openingText: string;
  parsedFields: { label: string; value: string }[];
  closingText: string;
  copyPageUrl: string;
  confirmUrl: string;
  termsHtml: string;
}): string {
  const primaryAccent = REPLY.brand.primary;
  const headerDark = REPLY.brand.headerDark;

  const fieldsHtml = opts.parsedFields
    .map(
      (f) => `
      <div style="background-color:#FAF9F5; border:1px solid #E5E2D9; border-radius:6px; padding:12px 14px; margin-bottom:8px;">
        <div style="font-size:11px; font-weight:700; color:#646B66; text-transform:uppercase; letter-spacing:0.6px;">${escapeHtml(f.label)}</div>
        <div style="font-family:monospace, Courier, sans-serif; font-size:15px; font-weight:700; color:${headerDark}; margin-top:3px; word-break:break-all;">
          ${escapeHtml(f.value)}
        </div>
      </div>
    `
    )
    .join('');

  const body = `
    <p style="margin-top:0;">Dear <strong>${escapeHtml(opts.customerName)}</strong>,</p>
    <p>${escapeHtml(opts.openingText)}</p>

    <div style="background-color:#FAF8F3; border:1px solid #E5DFD2; border-top:3px solid ${primaryAccent}; border-radius:8px; padding:18px; text-align:center; margin:22px 0;">
      <div style="font-size:11px; font-weight:700; color:#646B66; text-transform:uppercase; letter-spacing:1.2px;">Total Delivered Amount Payable (Inc. GST)</div>
      <div style="font-size:26px; font-weight:800; color:${headerDark}; margin-top:4px;">
        ${escapeHtml(opts.amountStr)}
      </div>
    </div>

    <div style="margin:20px 0;">
      <div style="font-size:13px; font-weight:700; color:${headerDark}; text-transform:uppercase; letter-spacing:0.8px; margin-bottom:10px;">Verified Payment Details</div>
      ${fieldsHtml}
    </div>

    <p>${escapeHtml(opts.closingText)}</p>

    ${button(opts.copyPageUrl, 'View & Tap-to-Copy Payment Details')}

    ${callout(`
      <strong style="display:block; margin-bottom:6px; color:${headerDark};">Payment Terms &amp; Dispatch Conditions</strong>
      <ul style="margin:0; padding-left:18px;">
        ${opts.termsHtml}
      </ul>
    `)}

    <div style="margin-top:24px; text-align:center; padding-top:16px; border-top:1px solid #E5E2D9;">
      <a href="${opts.confirmUrl}" style="color:${primaryAccent}; font-weight:700; text-decoration:none; margin-right:18px;">Upload Payment Receipt &rarr;</a>
      <a href="mailto:${CONTACT.email}" style="color:#4A524D; font-weight:600; text-decoration:none;">Reply to Dispatch</a>
    </div>
  `;

  return shell({
    eyebrow: 'Tax Invoice & Payment Instructions',
    title: `Payment Details for Quote #${opts.orderRef}`,
    meta: `Amount Payable: ${opts.amountStr}`,
    bodyHtml: body,
  });
}

export function enquiryReplyEmail(enquiry: any, replyText: string): string {
  const primaryAccent = REPLY.brand.primary;

  const body = `
    <p style="margin-top:0;">Dear <strong>${escapeHtml(enquiry.name)}</strong>,</p>
    <p>Thank you for contacting <strong>${escapeHtml(SITE.name)}</strong> regarding your enquiry (Ref: <strong>${escapeHtml(enquiry.id)}</strong>).</p>

    <div style="background-color:#FAF9F5; border:1px solid #E5E2D9; border-top:3px solid ${primaryAccent}; border-radius:6px; padding:18px; margin:20px 0; font-size:15px; line-height:1.65; color:#141C18; white-space:pre-wrap;">
      ${escapeHtml(replyText)}
    </div>

    <div style="background-color:#F4F3EE; border-radius:6px; padding:14px; margin-top:24px; font-size:13px; color:#525A55;">
      <strong>Your Original Enquiry (${escapeHtml(enquiry.type)}):</strong><br>
      <em>"${escapeHtml(enquiry.message)}"</em>
    </div>

    <p style="margin-top:22px; font-size:14px; color:#646B66;">If you would like a formal delivered quote to your postcode, reply directly to this email or call our Brisbane office at <strong>${CONTACT.phone}</strong>.</p>
  `;

  return shell({
    eyebrow: 'Brisbane Specialist Response',
    title: `Re: Container Enquiry #${enquiry.id}`,
    bodyHtml: body,
  });
}
