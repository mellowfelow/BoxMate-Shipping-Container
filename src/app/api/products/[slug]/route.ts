import { NextRequest, NextResponse } from 'next/server';
import { PRODUCTS, SITE } from '@/config/site';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const resolvedParams = await params;
  const prod = PRODUCTS.find((p) => p.slug === resolvedParams.slug);

  if (!prod) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }

  return NextResponse.json(
    {
      ...prod,
      priceExGst: prod.price,
      currency: SITE.currency,
      url: `https://${SITE.domain}/shop/${prod.category}/${prod.slug}/`,
    },
    {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=300',
      },
    }
  );
}
