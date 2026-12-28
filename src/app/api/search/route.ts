import { NextRequest, NextResponse } from 'next/server';
import { PRODUCTS, POSTS, SITE } from '@/config/site';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q') || '';
  const term = q.toLowerCase().trim();

  if (!term) {
    return NextResponse.json({ query: q, products: [], posts: [] });
  }

  const matchingProducts = PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term) ||
      p.condition.toLowerCase().includes(term)
  ).map((p) => ({
    ...p,
    url: `https://${SITE.domain}/shop/${p.category}/${p.slug}/`,
  }));

  const matchingPosts = POSTS.filter(
    (post) =>
      post.title.toLowerCase().includes(term) ||
      post.excerpt.toLowerCase().includes(term) ||
      post.content.toLowerCase().includes(term)
  ).map((post) => ({
    ...post,
    url: `https://${SITE.domain}/blog/${post.slug}/`,
  }));

  return NextResponse.json(
    { query: q, products: matchingProducts, posts: matchingPosts },
    {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=120',
      },
    }
  );
}
