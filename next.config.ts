import type { NextConfig } from 'next';
import { isOpen } from './src/site/live-address';

const priv = [{ key: 'x-robots-tag', value: 'noindex, nofollow' }, { key: 'cache-control', value: 'private, no-store' }];
const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  /* The checks build into their own folder (scripts/kit.ts). Without this setting: `.next`, as always. */
  distDir: process.env.NEXT_DIST_DIR || '.next',
  /* The sharing pictures read these files while the site runs. */
  outputFileTracingIncludes: { '/**/opengraph-image*': ['./src/fonts/*.ttf', './public/brand/logo-on-dark.png'] },
  // Surfaced via `process.env.NEXT_PUBLIC_API_BASE_URL` to client code AND server components.
  // Repeated here so a missing setting shows when the site is built, not as a failed checkout later.
  env: { NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000' },
  async headers() {
    return [
      { source: '/:path*', headers: [{ key: 'x-content-type-options', value: 'nosniff' }, { key: 'x-frame-options', value: 'DENY' }] },
      /* A copy (a Vercel preview, another address): no answer of any kind, pictures and data included, belongs in a search engine. Read when the site is built. */
      ...(isOpen(process.env) ? [] : [{ source: '/:path*', headers: [{ key: 'x-robots-tag', value: 'noindex, nofollow' }] }]),
      /* Private pages never reach a search engine or a shared cache. An order's address carries its key, so it is never told to another site. */
      ...['/admin/:path*', '/account/:path*'].map((source) => ({ source, headers: priv })),
      ...['/orders/:path*', '/topups/:path*', '/reset-password'].map((source) => ({ source, headers: [...priv, { key: 'referrer-policy', value: 'no-referrer' }] })),
      { source: '/sprite.svg', headers: [{ key: 'cache-control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
    ];
  },
  /* A plain Markdown copy of every public page: the same address with .md at the end. */
  async rewrites() { return [{ source: '/:path*.md', destination: '/md/:path*' }]; },
};
export default config;
