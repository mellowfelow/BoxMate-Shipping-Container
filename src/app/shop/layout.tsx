import type { Metadata } from 'next';
import { SITE } from '@/config/site';

export const metadata: Metadata = {
  title: 'Shop All Shipping Containers for Sale Australia',
  description:
    'Browse new and used shipping containers for sale. Standard, high cube, refrigerated, side opening, container homes, pools and site offices. Filter by size and type.',
  alternates: {
    canonical: `https://${SITE.domain}/shop/`,
  },
};

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
