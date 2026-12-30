import { redis } from './redis';

export interface PlanAttachment {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
}

export interface Enquiry {
  id: string;
  createdAt: string;
  type: 'contact' | 'wholesale';
  name: string;
  email: string;
  phone?: string;
  company?: string;
  subject?: string;
  message: string;
  planAttachment?: PlanAttachment;
  planLink?: string;
  status: 'new' | 'replied';
  reply?: {
    text: string;
    repliedAt: string;
  };
}

const ENQUIRIES_KEY = 'boxmate:enquiries';

declare global {
  var __boxmateEnquiriesFallback: Map<string, Enquiry> | undefined;
}

function getFallbackMap(): Map<string, Enquiry> {
  if (!globalThis.__boxmateEnquiriesFallback) {
    globalThis.__boxmateEnquiriesFallback = new Map<string, Enquiry>();
  }
  return globalThis.__boxmateEnquiriesFallback;
}

export async function saveEnquiry(enquiry: Enquiry): Promise<boolean> {
  getFallbackMap().set(enquiry.id, enquiry);
  if (!redis) return true;
  try {
    await redis.hset(ENQUIRIES_KEY, { [enquiry.id]: JSON.stringify(enquiry) });
    return true;
  } catch (err) {
    console.error('[EnquiryStore] saveEnquiry error:', err);
    return true;
  }
}

export async function getEnquiry(id: string): Promise<Enquiry | null> {
  if (redis) {
    try {
      const data = await redis.hget<string | Enquiry>(ENQUIRIES_KEY, id);
      if (data) {
        return typeof data === 'string' ? JSON.parse(data) : data;
      }
    } catch (err) {
      console.error('[EnquiryStore] getEnquiry error:', err);
    }
  }
  return getFallbackMap().get(id) || null;
}

export async function listEnquiries(): Promise<Enquiry[]> {
  let list: Enquiry[] = [];
  if (redis) {
    try {
      const all = await redis.hgetall<Record<string, string | Enquiry>>(ENQUIRIES_KEY);
      if (all) {
        list = Object.values(all).map((v) => (typeof v === 'string' ? JSON.parse(v) : v));
      }
    } catch (err) {
      console.error('[EnquiryStore] listEnquiries error:', err);
    }
  }
  const seen = new Set(list.map((e) => e.id));
  for (const fb of getFallbackMap().values()) {
    if (!seen.has(fb.id)) list.push(fb);
  }
  return list.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function markEnquiryReplied(id: string, replyText: string): Promise<Enquiry | null> {
  const enq = await getEnquiry(id);
  if (!enq) return null;

  enq.status = 'replied';
  enq.reply = {
    text: replyText,
    repliedAt: new Date().toISOString(),
  };
  await saveEnquiry(enq);
  return enq;
}

export async function deleteEnquiry(id: string): Promise<boolean> {
  getFallbackMap().delete(id);
  if (!redis) return true;
  try {
    await redis.hdel(ENQUIRIES_KEY, id);
    return true;
  } catch (err) {
    console.error('[EnquiryStore] deleteEnquiry error:', err);
    return false;
  }
}
