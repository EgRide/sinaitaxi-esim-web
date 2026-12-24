import type { MetadataRoute } from 'next';
import { settings } from '@/site/settings';

export const dynamic = 'force-dynamic';
const READERS = ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'CCBot'];
const CLOSED = ['/admin', '/admin/', '/account', '/account/', '/orders/', '/topups/', '/api/'];
export default function robots(): MetadataRoute.Robots {
  if (!settings.indexing) return { rules: { userAgent: '*', disallow: '/' } };
  const rule = { allow: ['/', '/api/public/', '/api/mcp'], disallow: CLOSED };
  return { rules: [...READERS.map((userAgent) => ({ userAgent, ...rule })), { userAgent: '*', ...rule }], sitemap: `${settings.site}/sitemap.xml`, host: settings.site };
}
