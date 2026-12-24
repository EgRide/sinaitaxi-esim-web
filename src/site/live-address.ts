/** The address of the live site: what every canonical link, sitemap entry and structured fact names. */
export const LIVE = 'https://esim.sinaitaxi.com';
/** May search engines see this copy? ⚠️ On Vercel only its production; elsewhere the live address, unless it is switched off.
 *  Without VERCEL_ENV it stays open on purpose: Vercel can hide that name from a project, and the live site must not vanish from search engines for it. */
export const isOpen = (env: Record<string, string | undefined>) =>
  env.SITE_INDEXING?.trim() !== 'off' && (!env.VERCEL_ENV || env.VERCEL_ENV === 'production') && (env.SITE_URL?.trim() || LIVE).replace(/\/+$/, '') === LIVE;
