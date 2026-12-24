import { busy, openError, openJson, publicPlans } from '@/site/publicData';

export const dynamic = 'force-dynamic';
export const GET = async (req: Request) => { if (busy()) return openError('TOO_MANY', 'Too many requests. Wait a moment.', 429); const r = await publicPlans(new URL(req.url).searchParams.get('country') ?? ''); return r.ok ? openJson({ data: r.data }) : openError(r.status === 503 ? 'NO_ANSWER' : r.status === 404 ? 'NOT_FOUND' : 'BAD_REQUEST', r.message, r.status); };
