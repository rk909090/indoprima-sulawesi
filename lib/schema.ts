import type { SiteContent } from './content';
import { phoneIntl } from './content';
import type { CatalogCategory } from './types';
import { SITE_URL, abs } from './site';

export const BUSINESS_ID = `${SITE_URL}/#business`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** LocalBusiness + WebSite — dipasang di semua halaman publik. Nilainya dari menu "Info Toko & Kontak". */
export function siteSchema(c: SiteContent, catalog: CatalogCategory[]) {
  const b = c.business;
  const phones = b.phones.filter(Boolean).map(phoneIntl);
  const cats = catalog.map((x) => x.title);
  const lat = parseFloat(b.latitude);
  const lng = parseFloat(b.longitude);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['HardwareStore', 'HomeAndConstructionBusiness'],
        '@id': BUSINESS_ID,
        name: b.name,
        legalName: b.legalName,
        alternateName: b.alternateNames.filter(Boolean),
        slogan: b.slogan,
        description: b.description,
        url: `${SITE_URL}/`,
        image: abs(b.storeImage),
        logo: `${SITE_URL}/icon.svg`,
        ...(phones[0] ? { telephone: phones[0] } : {}),
        contactPoint: phones.map((telephone) => ({ '@type': 'ContactPoint', contactType: 'customer service', telephone, availableLanguage: ['id'], areaServed: 'ID' })),
        address: { '@type': 'PostalAddress', streetAddress: b.streetAddress, addressLocality: b.locality, addressRegion: b.region, postalCode: b.postalCode, addressCountry: 'ID' },
        ...(Number.isFinite(lat) && Number.isFinite(lng) ? { geo: { '@type': 'GeoCoordinates', latitude: lat, longitude: lng } } : {}),
        hasMap: b.mapsUrl,
        openingHoursSpecification: b.openingDays.length
          ? [{ '@type': 'OpeningHoursSpecification', dayOfWeek: b.openingDays, opens: b.opens, closes: b.closes }]
          : [],
        areaServed: b.areaServed.filter(Boolean).map((name) => ({ '@type': 'AdministrativeArea', name })),
        knowsAbout: cats,
        hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Produk interior & atap', itemListElement: cats.map((name) => ({ '@type': 'OfferCatalog', name })) },
      },
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: `${SITE_URL}/`,
        name: b.name,
        alternateName: 'Indoprima',
        inLanguage: 'id-ID',
        publisher: { '@id': BUSINESS_ID },
      },
    ],
  };
}
