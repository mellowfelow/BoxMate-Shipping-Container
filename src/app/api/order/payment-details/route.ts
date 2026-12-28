import { NextRequest, NextResponse } from 'next/server';
import { getOrder } from '@/lib/orderStore';
import { money, paymentTermsLines } from '@/lib/order';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'Missing order ID parameter' }, { status: 400 });
  }

  const order = await getOrder(id);
  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  return NextResponse.json({
    orderRef: order.id,
    customerName: order.customer.name,
    status: order.status,
    totalIncGst: order.totalIncGst,
    shippingQuote: order.shippingQuote,
    shippingBreakdown: order.shippingBreakdown || '',
    items: order.items || [],
    formattedAmount: money(order.totalIncGst),
    parsedFields: order.paymentDetails?.parsedFields || [],
    terms: paymentTermsLines(order.id),
  });
}
