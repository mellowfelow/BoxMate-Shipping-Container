import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import { SITE } from '@/config/site';
import { CartProvider } from '@/components/CartContext';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

const DEFAULT_TITLE = 'Shipping Containers for Sale Australia | Box Mate';

export const metadata: Metadata = {
  metadataBase: new URL(`https://${SITE.domain}`),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    'shipping containers for sale',
    'shipping containers for sale australia',
    'shipping containers for sale brisbane',
    'new and used shipping containers for sale',
    '20ft shipping containers for sale',
    '40ft high cube shipping containers for sale',
    'shipping container homes australia',
    'shipping container pools australia',
    'modified shipping containers qld',
    'buy shipping containers australia',
  ],
  alternates: {
    canonical: `https://${SITE.domain}/`,
  },
  openGraph: {
    title: DEFAULT_TITLE,
    description: SITE.description,
    type: 'website',
    locale: SITE.locale,
    siteName: SITE.name,
    url: `https://${SITE.domain}/`,
    images: [
      {
        url: '/images/hero-container-home.jpg',
        width: 1600,
        height: 900,
        alt: 'Shipping Containers for Sale Australia — Box Mate Shipping Containers',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_TITLE,
    description: SITE.description,
    images: ['/images/hero-container-home.jpg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-AU"
      className={`${cormorant.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#F7F6F2] text-[#141C18] font-sans antialiased selection:bg-[#A67C52]/20 selection:text-[#141C18]"
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-[#141C18] focus:text-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold"
        >
          Skip to main content
        </a>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
