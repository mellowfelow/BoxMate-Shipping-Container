import { NextRequest, NextResponse } from 'next/server';
import { checkAdminPasscode } from '@/lib/adminAuth';
import { getOrder, deleteOrder, saveOrder } from '@/lib/orderStore';
import { calculateAutoQuote, DeliveryVehicle, formatVehicleLabel } from '@/lib/shipping';
import { sendMail } from '@/lib/mailer';
import { automatedFullQuoteEmail } from '@/utils/emailTemplates';
import { SITE } from '@/config/site';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authErr = await checkAdminPasscode(req);
  if (authErr) return authErr;

  const resolvedParams = await params;
  const order = await getOrder(resolvedParams.id);
  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  return NextResponse.json({ order });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authErr = await checkAdminPasscode(req);
  if (authErr) return authErr;

  const resolvedParams = await params;
  const deleted = await deleteOrder(resolvedParams.id);
  return NextResponse.json({ success: deleted });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authErr = await checkAdminPasscode(req);
  if (authErr) return authErr;

  const resolvedParams = await params;
  const order = await getOrder(resolvedParams.id);
  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  const body = await req.json();

  if (body.status) {
    order.status = body.status;
  }

  // Allow Reply Portal admin to recalculate auto-quote by location/vehicle OR override shipping quote
  if (body.recalculate) {
    const calc = calculateAutoQuote({
      items: order.items.map((i) => ({
        id: i.id,
        slug: i.slug,
        name: i.name,
        condition: i.condition,
        quantity: i.quantity,
        price: i.price,
      })),
      postcode: body.postcode ?? order.customer.postcode,
      state: body.state ?? order.customer.state,
      zoneId: body.zoneId,
      deliveryVehicle: (body.deliveryVehicle || 'tilt-tray') as DeliveryVehicle,
      paymentMethod: order.paymentMethod,
    });

    if (body.postcode !== undefined) order.customer.postcode = String(body.postcode).replace(/\D/g, '').slice(0, 4);
    if (body.state !== undefined) order.customer.state = String(body.state).slice(0, 20);
    order.customer.deliveryZone = calc.zone.name;
    order.customer.deliveryType = formatVehicleLabel(calc.effectiveVehicle);
    order.containerSubtotalIncGst = calc.containerSubtotalIncGst;
    order.discountAmountIncGst = calc.discountAmountIncGst;
    order.shippingQuote = calc.shippingIncGst;
    order.shippingBreakdown = calc.shippingBreakdown;
    order.vehicleUpgradeReason = calc.vehicleUpgradeReason;
    order.totalIncGst = calc.totalIncGst;
    order.gstAmount = calc.gstAmount;
    order.subtotalExGst = calc.subtotalExGst;
  } else if (body.shippingQuote !== undefined) {
    const customShip = Math.max(0, Math.round(Number(body.shippingQuote) || 0));
    const containerSub =
      order.containerSubtotalIncGst ??
      order.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const discount = order.discountAmountIncGst ?? 0;
    const totalInc = Math.max(0, containerSub - discount + customShip);
    const gst = Math.round(totalInc / 11);

    order.shippingQuote = customShip;
    if (body.shippingBreakdown) order.shippingBreakdown = String(body.shippingBreakdown).slice(0, 200);
    order.totalIncGst = totalInc;
    order.gstAmount = gst;
    order.subtotalExGst = totalInc - gst;
  }

  let emailSent = false;
  if (body.resendAutoQuote) {
    const html = automatedFullQuoteEmail(order);
    const mailRes = await sendMail({
      to: order.customer.email,
      subject: `Updated Delivered Quote #${order.id} — $${order.totalIncGst.toLocaleString('en-AU')} AUD Inc. GST | ${SITE.name}`,
      html,
      text: `Updated Delivered Quote #${order.id} from ${SITE.name}. Total Delivered Price (Inc. GST): $${order.totalIncGst.toLocaleString('en-AU')} AUD.`,
    });
    emailSent = mailRes.sent;
    order.autoQuoteSentAt = new Date().toISOString();
    order.autoQuoteEmailDelivered = mailRes.sent;
    if (order.status === 'new') order.status = 'quote_sent';
  }

  await saveOrder(order);
  return NextResponse.json({ success: true, order, emailSent });
}
