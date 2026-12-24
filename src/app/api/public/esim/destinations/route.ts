import { busy, openError, openJson, publicDestinations } from '@/site/publicData';

export const dynamic = 'force-dynamic';
export const GET = async () => { if (busy()) return openError('TOO_MANY', 'Too many requests. Wait a moment.', 429); const d = await publicDestinations(); return d ? openJson({ data: d }) : openError('NO_ANSWER', 'The list did not load. Try again in a moment.', 503); };
