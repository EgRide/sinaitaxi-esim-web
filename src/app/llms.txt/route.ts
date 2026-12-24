import { llms } from '@/site/markdown';

export const dynamic = 'force-dynamic';
export const GET = async () => new Response(await llms(), { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600, stale-while-revalidate=86400' } });
