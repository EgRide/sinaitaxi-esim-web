import { timingSafeEqual } from 'node:crypto';
import { shopChanged } from '@/site/changed';
import { settings } from '@/site/settings';

/** For our own servers: "something on sale changed". Without the secret set, this door stays shut. */
export async function POST(req: Request) {
  const want = settings.revalidateSecret; const got = Buffer.from((req.headers.get('authorization') ?? '').replace(/^Bearer /, ''));
  if (!want || got.length !== Buffer.byteLength(want) || !timingSafeEqual(got, Buffer.from(want))) return Response.json({ error: { code: 'NOT_ALLOWED', message: 'Not allowed.' } }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as { paths?: unknown };
  const paths = Array.isArray(b?.paths) ? b.paths.filter((p): p is string => typeof p === 'string' && /^\/[a-z0-9/-]*$/.test(p)).slice(0, 500) : [];
  return Response.json({ data: await shopChanged(paths) });
}
