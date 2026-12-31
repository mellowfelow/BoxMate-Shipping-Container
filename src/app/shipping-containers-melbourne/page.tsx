import type { Metadata } from 'next';
import { SITE } from '@/config/site';
import LocationPage from '@/components/LocationPage';

export const metadata: Metadata = {
  title: 'Shipping Containers for Sale Melbourne | Victoria Delivery | Box Mate',
  description:
    'Buy new and used shipping containers in Melbourne and Victoria. All sizes and types with local delivery. Prices from $2,090 ex GST. Get a free quote today.',
  alternates: {
    canonical: `https://${SITE.domain}/shipping-containers-melbourne/`,
  },
};

export default function MelbournePage() {
  return (
    <LocationPage
      city="Melbourne"
      state="Victoria"
      stateShort="VIC"
      introText="Buy new and used shipping containers for delivery across Melbourne, Geelong and all of Victoria. We supply standard 10ft, 20ft and 40ft containers, high cubes, refrigerated reefers, container homes, pools and custom site offices. All containers dispatched from our Brisbane QLD depot with professional tilt-tray transport to Melbourne metro and regional VIC."
    />
  );
}
