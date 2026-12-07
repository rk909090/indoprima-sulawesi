import type { Metadata } from 'next';
import Script from 'next/script';
import ClickTracker from '@/components/ClickTracker';
import LeadCapture from '@/components/LeadCapture';
import JsonLd from '@/components/JsonLd';
import { getCatalog, getContent } from '@/lib/data';
import { siteSchema } from '@/lib/schema';

const GTM_ID = 'GTM-TZ4338WJ';

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContent();
  const { seoTitle: title, seoDescription: description } = c.home;
  return {
    title,
    description,
    applicationName: c.business.name,
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website',
      locale: 'id_ID',
      url: '/',
      siteName: c.business.name,
      title,
      description,
      images: [{ url: c.business.storeImage, alt: 'Tampak depan toko ' + c.business.name }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [c.business.storeImage] },
    // Verifikasi kepemilikan situs: Google Search Console & Bing Webmaster Tools.
    verification: {
      google: 'Pvz-NLe5IbNYnf0VTR0ECtKCVZGoNK69Ws64eWO0u-4',
      other: { 'msvalidate.01': '562657F865C47C6F67C9A5FFBB31D2B4' },
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
    },
  };
}

export default async function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [content, catalog] = await Promise.all([getContent(), getCatalog()]);
  return (
    <>
      {/* Google Tag Manager (noscript) */}
      <noscript>
        <iframe src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`} height="0" width="0" style={{ display: 'none', visibility: 'hidden' }} />
      </noscript>
      <JsonLd data={siteSchema(content, catalog)} />
      {children}
      <ClickTracker />
      <LeadCapture areas={content.business.areaServed} />
      {/* Google Tag Manager. Event 'gtm.js' wajib ada: tag GA4 (G-ZV9JXV9NSM) di container ini dipicu oleh event tersebut. */}
      <Script id="gtm-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});`}
      </Script>
      <Script async src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} strategy="afterInteractive" />
    </>
  );
}
