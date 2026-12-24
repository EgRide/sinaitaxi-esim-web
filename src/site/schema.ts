// Structured data: only what the page itself says. ⚠️ No rating: there are no reviews to count.
import { COMPANY, placesIn } from './info';
import { LIVE } from './live-address';

/* The country's sharing picture. The letters at the end are Next's own, made from the folder's name: check:seo fails when they change. */
const ORG = `${LIVE}#org`;
const ctx = { '@context': 'https://schema.org' };
export const organization = (n: number) => ({
  ...ctx, '@type': 'Organization', '@id': ORG, name: 'Sinai Taxi eSIM', alternateName: ['Sinai Taxi eSIM Marketplace', 'sinaitaxi eSIM'], legalName: COMPANY.legalName, url: LIVE, logo: `${LIVE}/brand/icon-512.png`,
  description: `Sinai Taxi eSIM is a global eSIM marketplace: ${placesIn(n)}. Pay in EUR, install one QR code, land already connected. No SIM swap, no roaming charges.`, sameAs: [COMPANY.main],
  parentOrganization: { '@type': 'Organization', name: COMPANY.name, url: COMPANY.main },
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: COMPANY.email, telephone: COMPANY.whatsapp.replace(/ /g, ''), availableLanguage: ['English'] },
  address: { '@type': 'PostalAddress', streetAddress: COMPANY.address.street, addressLocality: COMPANY.address.city, postalCode: COMPANY.address.postcode, addressCountry: COMPANY.address.country },
});
export const website = (n: number) => ({
  ...ctx, '@type': 'WebSite', '@id': `${LIVE}#website`, url: LIVE, name: 'Sinai Taxi eSIM', description: `Buy an eSIM for any country in 60 seconds. ${n > 0 ? `${n} destinations, ` : ''}EUR pricing, instant activation.`, inLanguage: 'en', publisher: { '@id': ORG },
  potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: `${LIVE}/?q={search_term_string}` }, 'query-input': 'required name=search_term_string' },
});
export const faq = (items: Array<{ q: string; a: string }>) => ({ ...ctx, '@type': 'FAQPage', mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })) });
export const crumbs = (items: Array<{ name: string; path: string }>) => ({ ...ctx, '@type': 'BreadcrumbList', itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${LIVE}${c.path}` })) });
export const country = (p: { code: string; name: string; plans: number; low: number; high: number; currency: string }) => ({
  ...ctx, '@type': 'Product', name: `Travel eSIM for ${p.name}`, description: `${p.plans} prepaid travel data ${p.plans === 1 ? 'plan' : 'plans'} for ${p.name}. Pay in EUR, instant QR-code activation, no roaming charges.`, url: `${LIVE}/destinations/${p.code.toLowerCase()}`, image: `${LIVE}/destinations/${p.code.toLowerCase()}/opengraph-image-jxj822`,
  brand: { '@type': 'Brand', name: 'Sinai Taxi eSIM' }, category: 'Travel data eSIM',
  offers: { '@type': 'AggregateOffer', priceCurrency: p.currency, lowPrice: p.low.toFixed(2), highPrice: p.high.toFixed(2), offerCount: p.plans, availability: 'https://schema.org/InStock', seller: { '@id': ORG } },
});
