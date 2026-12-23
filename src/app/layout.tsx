import type { Metadata } from 'next';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-500.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/dm-sans/latin-700.css';
import '@fontsource/playfair-display/latin-600.css';
import '@fontsource/playfair-display/latin-700.css';
import '@fontsource/playfair-display/latin-800.css';
import '@fontsource/playfair-display/latin-700-italic.css';
import './globals.css';
import './interior.css';
import './commerce.css';
import './information.css';
import { FloatingContact, Footer, Header, StoreHydration } from '@/components/StoreUI';
import { MotionPage } from '@/components/MotionUI';
import { siteUrl, storeDescription, storeName } from '@/data/branding';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl ?? 'http://localhost:3000'),
  title: { default: 'HighFive Supply Store | Jewellery & Personalized Gifts in Ghana', template: '%s | HighFive Supply Store' },
  description: storeDescription,
  applicationName: storeName,
  openGraph: { type: 'website', siteName: storeName, title: storeName, description: storeDescription, images: [{ url: '/images/social-cover.jpg', width: 1200, height: 630, alt: 'HighFive jewellery on cream satin' }] },
  twitter: { card: 'summary_large_image', images: ['/images/social-cover.jpg'] },
  icons: { icon: '/images/brand-mark.webp' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-GH"><body>
    <StoreHydration/><Header/><MotionPage>{children}</MotionPage><Footer/><FloatingContact/>
  </body></html>;
}

