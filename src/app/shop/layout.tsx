import type { Metadata } from 'next';
import { SITE } from '@/config/site';

export const metadata: Metadata = {
  title: 'Shop All Shipping Containers for Sale Australia',
  description:
    'Browse our full range of new and used shipping containers. Standard, high cube, refrigerated, side opening, container homes, pools and site offices. Filter by size, type and condition.',
  alternates: {
    canonical: `https://${SITE.domain}/shop/`,
  },
};

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
