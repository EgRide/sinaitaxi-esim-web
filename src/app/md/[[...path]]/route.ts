import { markdownOf } from '@/site/markdown';
import { settings } from '@/site/settings';

export const dynamic = 'force-dynamic';
export async function GET(_req: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const p = (await params).path ?? []; const path = !p.length || p.join('/') === 'index' ? '/' : `/${p.join('/')}`;
  const text = await markdownOf(path);
  if (!text) return new Response(text === undefined ? 'The service did not answer. Try again in a moment.\n' : 'There is no such page.\n', { status: text === undefined ? 503 : 404, headers: { 'content-type': 'text/plain; charset=utf-8', 'x-robots-tag': 'noindex' } });
  /* The page itself is the one to show in search results; this copy points to it. */
  return new Response(text, { headers: { 'content-type': 'text/markdown; charset=utf-8', 'cache-control': 'public, max-age=300, s-maxage=600', link: `<${settings.site}${path}>; rel="canonical"`, 'x-robots-tag': 'noindex' } });
}
