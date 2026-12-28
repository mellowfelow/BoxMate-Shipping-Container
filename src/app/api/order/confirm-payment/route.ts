import { NextRequest, NextResponse } from 'next/server';
import { markPaymentConfirmed } from '@/lib/orderStore';
import { sendMail } from '@/lib/mailer';
import { CONTACT, FORMS, REPLY, SITE } from '@/config/site';
import { shell, escapeHtml } from '@/utils/emailTemplates';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const orderRef = String(body?.orderRef || '').trim().slice(0, 40);
    const note = String(body?.note || '').trim().slice(0, 1000);
    const receiptFilename = String(body?.receiptFilename || '').trim().slice(0, 120);

    if (!orderRef) {
      return NextResponse.json({ success: false, message: 'Missing order reference' }, { status: 400 });
    }

    await markPaymentConfirmed(orderRef, {
      confirmedAt: new Date().toISOString(),
      note: note || 'Customer submitted payment confirmation online',
      receiptFilename: receiptFilename || undefined,
    });

    const shopEmail = process.env.ORDER_EMAIL || FORMS.destinations.order || CONTACT.email;

    const emailHtml = shell({
      eyebrow: 'Payment Confirmation Submitted',
      title: `Payment Receipt Logged for #${orderRef}`,
      bodyHtml: `
        <p>The client for quote/order <strong>#${escapeHtml(orderRef)}</strong> has submitted a payment confirmation notice online.</p>
        <div style="background-color:#FAF8F3; border:1px solid #E5DFD2; border-top:3px solid ${REPLY.brand.primary}; border-radius:6px; padding:14px; margin:16px 0;">
          <strong>Submitted Transaction Note:</strong><br>
          "${escapeHtml(note || 'No additional reference note provided')}"
          ${receiptFilename ? `<br><br><strong>Attached File Name:</strong> ${escapeHtml(receiptFilename)}` : ''}
        </div>
        <p>Please verify settlement clearance and book transport dispatch in the Reply Portal.</p>
        <div style="margin-top:20px;">
          <a href="https://${SITE.domain}/admin/orders/${orderRef}/" style="display:inline-block; background-color:${REPLY.brand.headerDark}; color:#FFFFFF; padding:11px 22px; border-radius:6px; text-decoration:none; font-weight:700;">Open Order in Reply Portal &rarr;</a>
        </div>
      `,
    });

    await sendMail({
      to: shopEmail,
      subject: `[PAYMENT CONFIRMED] #${orderRef} - Remittance Logged`,
      html: emailHtml,
      text: `Customer submitted payment confirmation for #${orderRef}. Note: ${note}`,
    });

    return NextResponse.json({
      success: true,
      message: 'Payment confirmation received.',
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || 'Error processing confirmation' },
      { status: 500 }
    );
  }
}
