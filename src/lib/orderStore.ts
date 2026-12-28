import { redis } from './redis';

export interface OrderItem {
  id: string;
  slug?: string;
  sku?: string;
  name: string;
  condition?: 'new' | 'used';
  conditionLabel?: string;
  size?: string;
  category?: string;
  quantity: number;
  price: number; // Unit price Inc. GST (AUD)
}

export interface Order {
  id: string;
  createdAt: string;
  channel: 'email' | 'whatsapp';
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    suburb?: string;
    state?: string;
    postcode?: string;
    deliveryType: string;
    deliveryZone?: string;
    notes?: string;
  };
  items: OrderItem[];
  containerSubtotalIncGst?: number;
  discountAmountIncGst?: number;
  subtotalExGst: number;
  gstAmount: number;
  shippingQuote: number;
  shippingBreakdown?: string;
  vehicleUpgradeReason?: string | null;
  totalIncGst: number;
  paymentMethod: string;
  status: 'new' | 'quote_sent' | 'payment_sent' | 'payment_confirmed' | 'dispatched' | 'completed';
  autoQuoteSentAt?: string;
  autoQuoteEmailDelivered?: boolean;
  paymentDetails?: {
    methodId: string;
    rawDetail: string;
    parsedFields: { label: string; value: string }[];
    sentAt: string;
    amountStr: string;
  };
  paymentConfirmation?: {
    confirmedAt: string;
    note?: string;
    receiptFilename?: string;
  };
}

const ORDERS_KEY = 'boxmate:orders';

// In-memory fallback so orders & the Reply Portal work smoothly even before Upstash Redis env vars are configured.
declare global {
  var __boxmateOrdersFallback: Map<string, Order> | undefined;
}

function getFallbackMap(): Map<string, Order> {
  if (!globalThis.__boxmateOrdersFallback) {
    globalThis.__boxmateOrdersFallback = new Map<string, Order>();
  }
  return globalThis.__boxmateOrdersFallback;
}

export async function saveOrder(order: Order): Promise<boolean> {
  getFallbackMap().set(order.id, order);

  if (!redis) {
    return true;
  }
  try {
    await redis.hset(ORDERS_KEY, { [order.id]: JSON.stringify(order) });
    return true;
  } catch (err) {
    console.error('[OrderStore] saveOrder error:', err);
    return true;
  }
}

export async function getOrder(id: string): Promise<Order | null> {
  if (redis) {
    try {
      const data = await redis.hget<string | Order>(ORDERS_KEY, id);
      if (data) {
        return typeof data === 'string' ? JSON.parse(data) : data;
      }
    } catch (err) {
      console.error('[OrderStore] getOrder error:', err);
    }
  }
  return getFallbackMap().get(id) || null;
}

export async function listOrders(): Promise<Order[]> {
  let orders: Order[] = [];

  if (redis) {
    try {
      const all = await redis.hgetall<Record<string, string | Order>>(ORDERS_KEY);
      if (all) {
        orders = Object.values(all).map((v) => (typeof v === 'string' ? JSON.parse(v) : v));
      }
    } catch (err) {
      console.error('[OrderStore] listOrders error:', err);
    }
  }

  // Merge any in-memory entries not present in Redis
  const seen = new Set(orders.map((o) => o.id));
  for (const fallbackOrder of getFallbackMap().values()) {
    if (!seen.has(fallbackOrder.id)) {
      orders.push(fallbackOrder);
    }
  }

  return orders.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function markOrderSent(
  id: string,
  paymentDetails: Order['paymentDetails']
): Promise<Order | null> {
  const order = await getOrder(id);
  if (!order) return null;

  order.status = 'payment_sent';
  order.paymentDetails = paymentDetails;
  await saveOrder(order);
  return order;
}

export async function markPaymentConfirmed(
  id: string,
  confirmation: Order['paymentConfirmation']
): Promise<Order | null> {
  const order = await getOrder(id);
  if (!order) return null;

  order.status = 'payment_confirmed';
  order.paymentConfirmation = confirmation;
  await saveOrder(order);
  return order;
}

export async function deleteOrder(id: string): Promise<boolean> {
  getFallbackMap().delete(id);
  if (!redis) return true;
  try {
    await redis.hdel(ORDERS_KEY, id);
    return true;
  } catch (err) {
    console.error('[OrderStore] deleteOrder error:', err);
    return false;
  }
}
