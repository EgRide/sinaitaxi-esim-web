import { HOW_FAQ, STEPS } from '@/site/guides';
import { COMPANY, SISTERS, places } from '@/site/info';
import { count } from '@/site/live';
import { openJson } from '@/site/publicData';
import { settings } from '@/site/settings';

export const dynamic = 'force-dynamic';
export const GET = async () => openJson({ name: 'Sinai Taxi eSIM', about: `Prepaid travel data by eSIM. ${places(await count())}. Prices in EUR.`, website: settings.site, company: COMPANY, services: SISTERS, how_it_works: STEPS.map((s) => ({ step: s.t, about: s.s })), questions: HOW_FAQ.map((x) => ({ question: x.q, answer: x.a })) });
