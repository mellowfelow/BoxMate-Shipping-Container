import { SITE } from '@/config/site';

export const metadata = {
  title: 'Contact Our Container Specialists | Brisbane QLD 4121',
  description:
    'Contact Box Mate Shipping Containers in Brisbane QLD 4121. Phone, email, or enquiry form for shipping container sales, delivery quotes, and container home consultations.',
  alternates: {
    canonical: `https://${SITE.domain}/contact/`,
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
