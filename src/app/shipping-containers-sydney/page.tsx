import type { Metadata } from 'next';
import { SITE } from '@/config/site';
import LocationPage from '@/components/LocationPage';

export const metadata: Metadata = {
  title: 'Shipping Containers for Sale Sydney | NSW Delivery | Box Mate',
  description:
    'Buy new and used shipping containers in Sydney and NSW. Standard, high cube, refrigerated and modified containers. Local delivery from $2,090 ex GST. Free quotes.',
  alternates: {
    canonical: `https://${SITE.domain}/shipping-containers-sydney/`,
  },
};

export default function SydneyPage() {
  return (
    <LocationPage
      city="Sydney"
      state="New South Wales"
      stateShort="NSW"
      introText="Buy new and used shipping containers for delivery across Sydney, Wollongong, Newcastle and all of New South Wales. We supply standard 10ft, 20ft and 40ft containers, high cubes, refrigerated reefers, container homes, pools and custom site offices. All containers dispatched from our Brisbane QLD depot with professional transport to Sydney metro and regional NSW."
    />
  );
}
