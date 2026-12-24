import { settings } from '@/site/settings';

export const dynamic = 'force-dynamic';
/** IndexNow reads this file to know the messages come from us. The key is public by design. */
export const GET = () => (settings.indexNowKey && settings.indexing ? new Response(settings.indexNowKey, { headers: { 'content-type': 'text/plain; charset=utf-8' } }) : new Response('Not set.\n', { status: 404 }));
