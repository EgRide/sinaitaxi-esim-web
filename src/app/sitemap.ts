import type { MetadataRoute } from 'next';
import { liveCountries } from '@/site/live';
import { PAGES, countryPath } from '@/site/pages';
import { settings } from '@/site/settings';

export const dynamic = 'force-dynamic';
/** Only pages that sell or inform. A date is written only where we know when the page changed: the service gives none for countries, so none is made up. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!settings.indexing) return [];
  const { list, down } = await liveCountries(); const at = (p: string) => `${settings.site}${p}`;
  if (down) throw new Error('The eSIM service did not answer: the site map a search engine already has is better than one without countries.');
  return [...PAGES.map((p) => ({ url: at(p.path), changeFrequency: p.often, priority: p.weight, ...(p.changed ? { lastModified: p.changed } : {}) })), ...list.map((c) => ({ url: at(countryPath(c.code)), changeFrequency: 'weekly' as const, priority: 0.9 }))];
}
