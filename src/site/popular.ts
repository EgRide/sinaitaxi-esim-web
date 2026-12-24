import type { Country } from '@/lib/api';

/* Used by the server and by the browser, so it stands apart from the client parts. */
const POPULAR = ['US', 'GB', 'TR', 'EG', 'AE', 'SA', 'JP', 'IT', 'FR', 'ES', 'TH', 'DE'];
export const popular = (l: Country[], n = 12) => { const m = new Map(l.map((c) => [c.code, c])); return POPULAR.map((x) => m.get(x)).filter((x): x is Country => Boolean(x)).slice(0, n); };
