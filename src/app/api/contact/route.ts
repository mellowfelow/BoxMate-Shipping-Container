import { NextRequest, NextResponse } from 'next/server';
import { FORMS, CONTACT, SITE, REPLY } from '@/config/site';
import { sendMail } from '@/lib/mailer';
import { saveOrder, Order } from '@/lib/orderStore';
import { saveEnquiry, Enquiry } from '@/lib/enquiryStore';
import { calculateAutoQuote, DeliveryVehicle, formatVehicleLabel } from '@/lib/shipping';
import { automatedFullQuoteEmail, escapeHtml, shell } from '@/utils/emailTemplates';

function generateRandomRef(prefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 6; i++) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${prefix}-${rand}`;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      formName,
      channel,
      customer,
      items,
      paymentMethod,
      name,
      email,
      phone,
      company,
      message,
      subject,
    } = body;

    // 1. AUTOMATED MULTI-CONTAINER QUOTE / ORDER SUBMISSION
    if (formName === 'order') {
      const custName = String(customer?.name || '').trim().slice(0, 120);
      const custEmail = String(customer?.email || '').trim().slice(0, 160);
      const custPhone = String(customer?.phone || '').trim().slice(0, 40);
      const custAddress = String(customer?.address || '').trim().slice(0, 200);
      const custSuburb = String(customer?.suburb || '').trim().slice(0, 80);
      const custState = String(customer?.state || 'QLD').trim().slice(0, 20);
      const custPostcode = String(customer?.postcode || '').replace(/\D/g, '').slice(0, 4);
      const custNotes = String(customer?.notes || '').trim().slice(0, 1000);
      const zoneId = String(customer?.deliveryZone || body.zoneId || '').trim();

      if (!custName || !custEmail || !isValidEmail(custEmail) || !custPhone || !custAddress) {
        return NextResponse.json(
          {
            success: false,
            message: 'Please provide your full name, a valid email address, phone number, and delivery street address.',
          },
          { status: 400 }
        );
      }

      if (!Array.isArray(items) || items.length === 0) {
        return NextResponse.json(
          { success: false, message: 'Please add at least one container to your quote cart.' },
          { status: 400 }
        );
      }

      // Server-side authoritative pricing & location-based shipping calculation
      const requestedVehicle = (customer?.deliveryType || 'tilt-tray') as DeliveryVehicle;
      const safePaymentMethod = String(paymentMethod || 'bank-transfer').slice(0, 60);

      const calc = calculateAutoQuote({
        items,
        zoneId,
        postcode: custPostcode,
        state: custState,
        deliveryVehicle: requestedVehicle,
        paymentMethod: safePaymentMethod,
      });

      if (calc.items.length === 0) {
        return NextResponse.json(
          { success: false, message: 'No valid container items were found in your quote request.' },
          { status: 400 }
        );
      }

      const orderId = generateRandomRef(REPLY.orderPrefix || 'BM');
      const nowIso = new Date().toISOString();

      const orderRecord: Order = {
        id: orderId,
        createdAt: nowIso,
        channel: channel === 'whatsapp' ? 'whatsapp' : 'email',
        customer: {
          name: custName,
          email: custEmail,
          phone: custPhone,
          address: custAddress,
          suburb: custSuburb,
          state: custState,
          postcode: custPostcode,
          deliveryType: formatVehicleLabel(calc.effectiveVehicle),
          deliveryZone: calc.zone.name,
          notes: custNotes,
        },
        items: calc.items.map((i) => ({
          id: i.id,
          slug: i.slug,
          sku: i.sku,
          name: i.name,
          condition: i.condition,
          conditionLabel: i.conditionLabel,
          size: i.size,
          category: i.category,
          quantity: i.quantity,
          price: i.unitPriceIncGst,
        })),
        containerSubtotalIncGst: calc.containerSubtotalIncGst,
        discountAmountIncGst: calc.discountAmountIncGst,
        subtotalExGst: calc.subtotalExGst,
        gstAmount: calc.gstAmount,
        shippingQuote: calc.shippingIncGst,
        shippingBreakdown: calc.shippingBreakdown,
        vehicleUpgradeReason: calc.vehicleUpgradeReason,
        totalIncGst: calc.totalIncGst,
        paymentMethod: safePaymentMethod,
        status: 'quote_sent',
        autoQuoteSentAt: nowIso,
      };

      // UNCONDITIONAL AUTOMATED DELIVERED QUOTE EMAIL TO CUSTOMER (Web & WhatsApp)
      const customerEmailHtml = automatedFullQuoteEmail(orderRecord);
      const customerMailResult = await sendMail({
        to: custEmail,
        subject: `Your Complete Delivered Quote #${orderRecord.id} — $${orderRecord.totalIncGst.toLocaleString('en-AU')} AUD Inc. GST | ${SITE.name}`,
        html: customerEmailHtml,
        text: `Formal Delivered Quote #${orderRecord.id} from ${SITE.name}. Containers: $${calc.containerSubtotalIncGst.toLocaleString('en-AU')} AUD | Delivery (${calc.shippingBreakdown}): $${calc.shippingIncGst.toLocaleString('en-AU')} AUD | Includes 10% GST: $${calc.gstAmount.toLocaleString('en-AU')} AUD | Total Delivered Price: $${calc.totalIncGst.toLocaleString('en-AU')} AUD Inc. GST.`,
      });

      orderRecord.autoQuoteEmailDelivered = customerMailResult.sent;

      // Save to Redis + fallback store for Reply Portal visibility
      await saveOrder(orderRecord);

      // Email Shop Admin Notification
      const shopEmail = process.env.ORDER_EMAIL || FORMS.destinations.order || CONTACT.email;
      const adminItemsHtml = orderRecord.items
        .map(
          (i) =>
            `<li><strong>${i.quantity}× ${escapeHtml(i.name)}</strong>${
              i.conditionLabel ? ` (${escapeHtml(i.conditionLabel)})` : ''
            } — $${(i.price * i.quantity).toLocaleString('en-AU')} AUD Inc. GST</li>`
        )
        .join('');

      const adminEmailBody = shell({
        eyebrow: `New ${orderRecord.channel === 'whatsapp' ? 'WhatsApp' : 'Web'} Auto-Quote Generated`,
        title: `Quote #${orderRecord.id} — $${orderRecord.totalIncGst.toLocaleString('en-AU')} AUD`,
        meta: `Client: ${escapeHtml(custName)} (${escapeHtml(custEmail)})`,
        bodyHtml: `
          <p>The automated quoting system has calculated and issued a complete delivered quote on <strong>${escapeHtml(SITE.name)}</strong>.</p>
          <div style="background-color:#FAF9F5; border:1px solid #E5E2D9; padding:16px; border-radius:8px; margin:16px 0; font-size:14px; line-height:1.7;">
            <strong>Reference:</strong> ${escapeHtml(orderRecord.id)}<br>
            <strong>Customer:</strong> ${escapeHtml(custName)} (${escapeHtml(custEmail)} · ${escapeHtml(custPhone)})<br>
            <strong>Destination:</strong> ${escapeHtml(custAddress)}, ${escapeHtml(custSuburb)} ${escapeHtml(custState)} ${escapeHtml(custPostcode)}<br>
            <strong>Detected Zone:</strong> ${escapeHtml(calc.zone.name)}<br>
            <strong>Transport:</strong> ${escapeHtml(orderRecord.customer.deliveryType)}<br>
            <strong>Containers Subtotal:</strong> $${calc.containerSubtotalIncGst.toLocaleString('en-AU')} AUD Inc. GST<br>
            <strong>Auto-Calculated Shipping:</strong> $${calc.shippingIncGst.toLocaleString('en-AU')} AUD Inc. GST (${escapeHtml(calc.shippingBreakdown)})<br>
            <strong>10% GST Included:</strong> $${calc.gstAmount.toLocaleString('en-AU')} AUD<br>
            <strong>Total Delivered Price:</strong> <strong>$${calc.totalIncGst.toLocaleString('en-AU')} AUD Inc. GST</strong>
          </div>
          <div><strong>Selected Container(s):</strong></div>
          <ul>${adminItemsHtml}</ul>
          <p><strong>Site Access Notes:</strong> ${escapeHtml(custNotes || 'None provided')}</p>
          <div style="margin-top:20px;">
            <a href="https://${SITE.domain}/admin/orders/${orderRecord.id}/" style="display:inline-block; background-color:${REPLY.brand.headerDark}; color:#FFFFFF; padding:11px 22px; border-radius:6px; text-decoration:none; font-weight:700;">Open Quote in Reply Portal &rarr;</a>
          </div>
        `,
      });

      await sendMail({
        to: shopEmail,
        subject: `[AUTO-QUOTE] #${orderRecord.id} - ${custName} ($${orderRecord.totalIncGst.toLocaleString('en-AU')} AUD Delivered)`,
        html: adminEmailBody,
        text: `Auto-Quote #${orderRecord.id} for ${custName} (${custSuburb} ${custState} ${custPostcode}) — Total Delivered: $${orderRecord.totalIncGst} AUD Inc. GST`,
        replyTo: custEmail,
      });

      return NextResponse.json({
        success: true,
        orderId: orderRecord.id,
        autoQuoteEmailDelivered: customerMailResult.sent,
        quote: {
          id: orderRecord.id,
          items: orderRecord.items,
          containerSubtotalIncGst: calc.containerSubtotalIncGst,
          discountAmountIncGst: calc.discountAmountIncGst,
          shippingIncGst: calc.shippingIncGst,
          shippingBreakdown: calc.shippingBreakdown,
          zoneName: calc.zone.name,
          transitDays: calc.zone.transitDays,
          effectiveVehicle: orderRecord.customer.deliveryType,
          vehicleUpgradeReason: calc.vehicleUpgradeReason,
          subtotalExGst: calc.subtotalExGst,
          gstAmount: calc.gstAmount,
          totalIncGst: calc.totalIncGst,
        },
        message: 'Complete delivered quote generated and dispatched.',
      });
    }

    // 2. CONTACT / WHOLESALE / CUSTOM PLAN & MODIFICATION ENQUIRY SUBMISSION
    const isWholesale = formName === 'wholesale';
    const senderName = String(name || customer?.name || '').trim().slice(0, 120);
    const senderEmail = String(email || customer?.email || '').trim().slice(0, 160);
    const senderPhone = String(phone || customer?.phone || '').trim().slice(0, 40);
    const senderCompany = String(company || '').trim().slice(0, 120);
    const senderSubject = String(
      subject || (isWholesale ? 'Commercial Bulk Purchase Request' : 'General Container Enquiry')
    )
      .trim()
      .slice(0, 160);
    const senderMessage = String(message || customer?.notes || '').trim().slice(0, 4500);

    if (!senderName || !senderEmail || !isValidEmail(senderEmail) || !senderMessage) {
      return NextResponse.json(
        { success: false, message: 'Please provide your name, a valid email address, and your enquiry message.' },
        { status: 400 }
      );
    }

    // Validate optional architectural floor plan attachment
    let safeAttachment: Enquiry['planAttachment'];
    if (body.planAttachment && typeof body.planAttachment === 'object') {
      const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];
      const rawMime = String(body.planAttachment.mimeType || '');
      const rawDataUrl = String(body.planAttachment.dataUrl || '');
      const rawName = String(body.planAttachment.fileName || 'floor-plan')
        .replace(/[^a-zA-Z0-9._ -]/g, '_')
        .slice(0, 120);
      const rawSize = Number(body.planAttachment.sizeBytes) || 0;

      if (
        allowedTypes.includes(rawMime) &&
        rawDataUrl.startsWith(`data:${rawMime};base64,`) &&
        rawSize > 0 &&
        rawSize <= 4 * 1024 * 1024 &&
        rawDataUrl.length <= 6 * 1024 * 1024
      ) {
        safeAttachment = {
          fileName: rawName,
          mimeType: rawMime,
          sizeBytes: rawSize,
          dataUrl: rawDataUrl,
        };
      }
    }

    let safePlanLink: string | undefined;
    if (typeof body.planLink === 'string' && body.planLink.trim()) {
      const candidate = body.planLink.trim().slice(0, 500);
      if (/^https?:\/\//i.test(candidate)) {
        safePlanLink = candidate;
      }
    }

    const enqId = generateRandomRef('ENQ');
    const enquiryRecord: Enquiry = {
      id: enqId,
      createdAt: new Date().toISOString(),
      type: isWholesale ? 'wholesale' : 'contact',
      name: senderName,
      email: senderEmail,
      phone: senderPhone,
      company: senderCompany,
      subject: senderSubject,
      message: senderMessage,
      planAttachment: safeAttachment,
      planLink: safePlanLink,
      status: 'new',
    };

    await saveEnquiry(enquiryRecord);

    const destEmail = isWholesale
      ? process.env.WHOLESALE_EMAIL || FORMS.destinations.wholesale || CONTACT.email
      : process.env.CONTACT_EMAIL || FORMS.destinations.contact || CONTACT.email;

    const enquiryMailHtml = shell({
      eyebrow: isWholesale ? 'Commercial & Wholesale Enquiry' : 'New Customer Enquiry',
      title: `Enquiry #${enquiryRecord.id} — ${escapeHtml(senderName)}`,
      bodyHtml: `
        <p>A new enquiry has been logged on <strong>${escapeHtml(SITE.name)}</strong>.</p>
        <div style="background-color:#FAF9F5; border:1px solid #E5E2D9; padding:16px; border-radius:8px; margin:16px 0; font-size:14px; line-height:1.7;">
          <strong>Name:</strong> ${escapeHtml(senderName)}<br>
          <strong>Email:</strong> ${escapeHtml(senderEmail)}<br>
          <strong>Phone:</strong> ${escapeHtml(senderPhone || 'Not provided')}<br>
          ${senderCompany ? `<strong>Company:</strong> ${escapeHtml(senderCompany)}<br>` : ''}
          <strong>Subject:</strong> ${escapeHtml(senderSubject)}
          ${safeAttachment ? `<br><strong>Attached Floor Plan:</strong> ${escapeHtml(safeAttachment.fileName)} (${Math.max(1, Math.round(safeAttachment.sizeBytes / 1024))} KB — viewable in Reply Portal)` : ''}
          ${safePlanLink ? `<br><strong>External Plan Link:</strong> <a href="${escapeHtml(safePlanLink)}">${escapeHtml(safePlanLink)}</a>` : ''}
        </div>
        <div style="background-color:#F4F3EE; border-top:3px solid ${REPLY.brand.primary}; padding:14px; border-radius:6px; white-space:pre-wrap; font-size:14px;">
          ${escapeHtml(senderMessage)}
        </div>
        <div style="margin-top:20px;">
          <a href="https://${SITE.domain}/admin/enquiries/${enquiryRecord.id}/" style="display:inline-block; background-color:${REPLY.brand.headerDark}; color:#FFFFFF; padding:11px 22px; border-radius:6px; text-decoration:none; font-weight:700;">Reply in Admin Portal &rarr;</a>
        </div>
      `,
    });

    await sendMail({
      to: destEmail,
      subject: `[${isWholesale ? 'WHOLESALE' : 'ENQUIRY'}] #${enquiryRecord.id} - ${senderName}`,
      html: enquiryMailHtml,
      text: `New ${isWholesale ? 'Wholesale' : 'Contact'} Enquiry #${enquiryRecord.id} from ${senderName} (${senderEmail}): ${senderMessage}`,
      replyTo: senderEmail,
    });

    return NextResponse.json({
      success: true,
      enquiryId: enquiryRecord.id,
      message: 'Enquiry received successfully.',
    });
  } catch (err: any) {
    console.error('[ContactAPI] Error handling form submission:', err);
    return NextResponse.json(
      { success: false, message: 'Unable to process request right now. Please try again.' },
      { status: 500 }
    );
  }
}
