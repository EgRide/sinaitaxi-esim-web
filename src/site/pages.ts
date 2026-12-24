import { doc as privacy } from '@/legal/privacy';
import { doc as refunds } from '@/legal/refund-policy';
import { doc as terms } from '@/legal/terms';
import type { Legal } from '@/legal/kinds';

export const LEGAL: Legal[] = [privacy, terms, refunds];
type Often = 'daily' | 'weekly' | 'monthly' | 'yearly';
/** The pages that sell or inform. `changed` = the day its words last changed: change it together with the words, never otherwise. */
export const PAGES: Array<{ path: string; name: string; about: string; often: Often; weight: number; changed?: string }> = [
  { path: '/', name: 'All destinations', about: 'every country on sale, with its lowest price', often: 'daily', weight: 1 },
  { path: '/how-it-works', name: 'How it works', about: 'the four steps, what an eSIM is, troubleshooting and questions', often: 'monthly', weight: 0.8, changed: '2026-12-24' },
  { path: '/why-us', name: 'Why us', about: 'eSIM next to roaming and an airport SIM, and what we leave out', often: 'monthly', weight: 0.8, changed: '2026-12-24' },
  { path: '/install-esim', name: 'Install an eSIM', about: 'steps for iPhone and Android, by QR code or by hand', often: 'monthly', weight: 0.7, changed: '2026-12-24' },
  ...LEGAL.map((d) => ({ path: d.path, name: d.eye, about: d.sub, often: 'yearly' as const, weight: 0.3 })),
];
export const countryPath = (code: string) => `/destinations/${code.toLowerCase()}`;
