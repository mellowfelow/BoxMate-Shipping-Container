import type { Metadata } from 'next';
import { SITE } from '@/config/site';
import LocationPage from '@/components/LocationPage';

export const metadata: Metadata = {
  title: 'Shipping Containers for Sale Brisbane | Local QLD Delivery | Box Mate',
  description:
    'Buy new and used shipping containers in Brisbane and Queensland. Standard, high cube, refrigerated and modified containers. Local delivery from $2,090 ex GST. Free quotes.',
  alternates: {
    canonical: `https://${SITE.domain}/shipping-containers-brisbane/`,
  },
};

export default function BrisbanePage() {
  return (
    <LocationPage
      city="Brisbane"
      state="Queensland"
      stateShort="QLD"
      introText="Buy new and used shipping containers for delivery across Brisbane, the Gold Coast, Sunshine Coast and all of Queensland. As our home base, Brisbane orders benefit from the fastest dispatch times and lowest delivery rates. Standard 10ft, 20ft and 40ft containers, high cubes, refrigerated reefers, container homes, pools and custom site offices - all dispatched from our Brisbane QLD 4121 depot."
    />
  );
}
