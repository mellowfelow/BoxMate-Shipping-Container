import { NextRequest, NextResponse } from 'next/server';
import { checkAdminPasscode } from '@/lib/adminAuth';
import { getOrder, markOrderSent } from '@/lib/orderStore';
import { parsePaymentDetail, paymentMethodParts, paymentTermsHtml, money } from '@/lib/order';
import { sendMail } from '@/lib/mailer';
import { paymentDetailsEmail } from '@/utils/emailTemplates';
import { SITE } from '@/config/site';

export async function POST(req: NextRequest) {
  const authErr = await checkAdminPasscode(req);
  if (authErr) return authErr;

  try {
    const body = await req.json();
    const { orderId, methodId, detailText } = body;

    if (!orderId || !methodId || !detailText) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const order = await getOrder(orderId);
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const parsedFields = parsePaymentDetail(detailText);
    const amountStr = money(order.totalIncGst);
    const parts = paymentMethodParts(methodId, amountStr, order.id);
    const termsHtml = paymentTermsHtml(order.id);

    const copyPageUrl = `https://${SITE.domain}/order/payment-details/?id=${order.id}`;
    const confirmUrl = `https://${SITE.domain}/order/confirm-payment/?id=${order.id}`;

    const emailHtml = paymentDetailsEmail({
      orderRef: order.id,
      customerName: order.customer.name,
      amountStr,
      openingText: parts.opening,
      parsedFields,
      closingText: parts.closing,
      copyPageUrl,
      confirmUrl,
      termsHtml,
    });

    const sendRes = await sendMail({
      to: order.customer.email,
      subject: `Payment Details for Quote #${order.id} — ${amountStr} | ${SITE.name}`,
      html: emailHtml,
      text: `Payment details for Quote #${order.id}. Amount payable: ${amountStr}. View & copy online: ${copyPageUrl}`,
    });

    await markOrderSent(order.id, {
      methodId,
      rawDetail: detailText,
      parsedFields,
      sentAt: new Date().toISOString(),
      amountStr,
    });

    return NextResponse.json({
      success: true,
      emailSent: sendRes.sent,
      parsedFields,
      copyPageUrl,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 });
  }
}
