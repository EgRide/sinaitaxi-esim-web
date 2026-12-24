// The company's own facts, in one place: the pages, the structured data, llms.txt and the public JSON all read them here.
export const COMPANY = {
  name: 'Sinai Taxi', legalName: 'SINAI TAXI LTD', number: '14825809', address: { street: '71-75 Shelton Street, Covent Garden', city: 'London', postcode: 'WC2H 9JQ', country: 'GB', countryName: 'United Kingdom' },
  whatsapp: '+44 1748 220006', whatsappLink: 'https://wa.me/441748220006', email: 'sales@sinaitaxi.com', main: 'https://sinaitaxi.com',
} as const;
export const wa = (words: string) => `${COMPANY.whatsappLink}?text=${encodeURIComponent(words)}`;
export const HELP = wa('I need help with eSIM');
export const MAIL = `mailto:${COMPANY.email}`;
const at = (v: string | undefined) => (v && /^https:\/\/[a-z0-9.-]+/i.test(v) ? v.replace(/\/+$/, '') : null);
/** Sister sites. One without an address is not linked: a link must open something. */
export const SISTERS = { transfers: at(process.env.NEXT_PUBLIC_TRANSFERS_URL), hourly: at(process.env.NEXT_PUBLIC_HOURLY_URL), activities: at(process.env.NEXT_PUBLIC_ACTIVITIES_URL) };
/** Real store pages, once the apps are live. Until then the buttons open the "on its way" window. */
export const STORES = { ios: at(process.env.NEXT_PUBLIC_APP_IOS_URL), android: at(process.env.NEXT_PUBLIC_APP_ANDROID_URL) };
/** "187 destinations" from the service itself, or words without a number when it did not answer. ⚠️ Never a fixed number. */
export const places = (n: number) => (n > 0 ? `${n} destinations` : 'Destinations worldwide');
export const placesIn = (n: number) => (n > 0 ? `${n} destinations` : 'destinations worldwide');
