import type { Metadata } from 'next';
import { SITE } from '@/config/site';
import LocationPage from '@/components/LocationPage';

export const metadata: Metadata = {
  title: 'Shipping Containers for Sale Adelaide | SA Delivery | Box Mate',
  description:
    'Buy new and used shipping containers in Adelaide and South Australia. All sizes and types with local delivery. Prices from $2,090 ex GST. Get a free quote today.',
  alternates: {
    canonical: `https://${SITE.domain}/shipping-containers-adelaide/`,
  },
};

export default function AdelaidePage() {
  return (
    <LocationPage
      city="Adelaide"
      state="South Australia"
      stateShort="SA"
      introText="Buy new and used shipping containers for delivery across Adelaide and all of South Australia. We supply standard 10ft, 20ft and 40ft containers, high cubes, refrigerated reefers, container homes, pools and custom site offices. All containers dispatched from our Brisbane QLD depot with professional interstate transport to Adelaide metro and regional SA."
    />
  );
}
