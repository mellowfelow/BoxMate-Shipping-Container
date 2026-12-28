import { NextRequest, NextResponse } from 'next/server';
import { PRODUCTS, SITE } from '@/config/site';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const q = searchParams.get('q');
  const limitStr = searchParams.get('limit');

  let list = PRODUCTS;

  if (category) {
    list = list.filter((p) => p.category === category);
  }

  if (q) {
    const term = q.toLowerCase();
    list = list.filter(
      (p) => p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term)
    );
  }

  if (limitStr) {
    const limit = parseInt(limitStr, 10);
    if (!isNaN(limit)) list = list.slice(0, limit);
  }

  const responseList = list.map((p) => ({
    ...p,
    priceExGst: p.price,
    currency: SITE.currency,
    url: `https://${SITE.domain}/shop/${p.category}/${p.slug}/`,
  }));

  return NextResponse.json(responseList, {
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
