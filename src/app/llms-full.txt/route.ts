import { liveCountries } from '@/site/live';
import { llms, markdownOf } from '@/site/markdown';
import { PAGES, countryPath } from '@/site/pages';

export const dynamic = 'force-dynamic';
export const GET = async () => {
  const paths = [...PAGES.map((p) => p.path), ...(await liveCountries()).list.map((c) => countryPath(c.code))]; const pages: string[] = [];
  /* A few at a time: every country reads its live prices. */
  for (let i = 0; i < paths.length; i += 6) pages.push(...(await Promise.all(paths.slice(i, i + 6).map(markdownOf))).filter((x): x is string => Boolean(x)));
  return new Response([await llms(), ...pages].join('\n\n'), { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600, s-maxage=21600, stale-while-revalidate=86400' } });
};
