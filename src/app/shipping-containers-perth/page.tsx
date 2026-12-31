import type { Metadata } from 'next';
import { SITE } from '@/config/site';
import LocationPage from '@/components/LocationPage';

export const metadata: Metadata = {
  title: 'Shipping Containers for Sale Perth | WA Delivery | Box Mate',
  description:
    'Buy new and used shipping containers in Perth and Western Australia. All sizes and types with local delivery. Prices from $2,090 ex GST. Get a free quote today.',
  alternates: {
    canonical: `https://${SITE.domain}/shipping-containers-perth/`,
  },
};

export default function PerthPage() {
  return (
    <LocationPage
      city="Perth"
      state="Western Australia"
      stateShort="WA"
      introText="Buy new and used shipping containers for delivery across Perth, Fremantle and all of Western Australia. We supply standard 10ft, 20ft and 40ft containers, high cubes, refrigerated reefers, container homes, pools and custom site offices. All containers dispatched from our Brisbane QLD depot with professional interstate transport to Perth metro and regional WA."
    />
  );
}
