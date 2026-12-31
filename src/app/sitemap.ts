import { MetadataRoute } from 'next';
import { SITE, CATEGORIES, PRODUCTS, BLOG_POSTS } from '@/config/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = `https://${SITE.domain}`;
  const now = new Date();

  const staticRoutes = [
    '',
    '/shop/',
    '/custom-plans/',
    '/about/',
    '/wholesale/',
    '/faq/',
    '/contact/',
    '/blog/',
    '/search/',
    '/compare/',
    '/hire/',
    '/shipping-containers-brisbane/',
    '/shipping-containers-melbourne/',
    '/shipping-containers-sydney/',
    '/shipping-containers-perth/',
    '/shipping-containers-adelaide/',
  ].map((path) => ({
    url: `${baseUrl}${path || '/'}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1.0 : 0.8,
  }));

  const categoryRoutes = CATEGORIES.map((c) => ({
    url: `${baseUrl}/shop/${c.slug}/`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }));

  const productRoutes = PRODUCTS.map((p) => ({
    url: `${baseUrl}/shop/${p.category}/${p.slug}/`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }));

  const blogRoutes = BLOG_POSTS.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}/`,
    lastModified: new Date(post.date),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes, ...blogRoutes];
}
