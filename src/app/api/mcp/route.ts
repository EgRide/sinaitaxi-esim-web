import { FIXES, HOW_FAQ, STEPS, TROUBLE } from '@/site/guides';
import { COMPANY } from '@/site/info';
import { busy, publicDestinations, publicPlans } from '@/site/publicData';
import { settings } from '@/site/settings';

// A read-only MCP endpoint (Streamable HTTP, JSON answers, no session): AI assistants can look up destinations and live prices. Nothing here can buy, change or read anything about a person.
export const dynamic = 'force-dynamic';
const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26'];
const read = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const TOOLS = [
  { name: 'list_destinations', title: 'Where travel eSIMs are sold', description: 'Every country Sinai Taxi sells a travel eSIM for today, with its number of plans and lowest price in euros. Gives the country codes that get_plans needs.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: read },
  { name: 'get_plans', title: 'Live eSIM plans of one country', description: 'Data, days, price, network and fair-use rule of every plan for one country. Gives a link where the traveller can buy; it does not buy.', inputSchema: { type: 'object', properties: { country: { type: 'string', pattern: '^[A-Za-z]{2}$', description: 'Two-letter country code, for example EG' } }, required: ['country'], additionalProperties: false }, annotations: read },
  { name: 'how_it_works', title: 'How a travel eSIM works', description: 'How to buy and install an eSIM, common questions and fixes, and how to reach the team.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: read },
];
const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type, accept, mcp-protocol-version, mcp-session-id, authorization', 'access-control-allow-methods': 'POST, OPTIONS', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' };
const say = (id: unknown, body: object, status = 200) => Response.json({ jsonrpc: '2.0', id: id ?? null, ...body }, { status, headers: H });
const wrong = (id: unknown, code: number, message: string, status = 200) => say(id, { error: { code, message } }, status);
const answer = (id: unknown, data: object | null, problem = 'The service did not answer. Try again in a moment.') => say(id, { result: data ? { content: [{ type: 'text', text: JSON.stringify(data) }], structuredContent: data } : { isError: true, content: [{ type: 'text', text: problem }] } });

export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > 20_000) return wrong(null, -32600, 'Too long.', 413);
  type Message = { jsonrpc?: string; id?: unknown; method?: string; params?: { name?: string; arguments?: Record<string, unknown>; protocolVersion?: string } };
  let m: Message;
  try { m = JSON.parse(raw) as Message; } catch { return wrong(null, -32700, 'This is not JSON.', 400); }
  if (!m || typeof m !== 'object' || Array.isArray(m) || m.jsonrpc !== '2.0' || typeof m.method !== 'string') return wrong(null, -32600, 'Send one JSON-RPC 2.0 message.', 400);
  if (m.id === undefined) return new Response(null, { status: 202, headers: H });
  if (busy()) return wrong(m.id, -32000, 'Too many requests. Wait a moment.', 429);
  switch (m.method) {
    case 'initialize': return say(m.id, { result: { protocolVersion: VERSIONS.includes(m.params?.protocolVersion ?? '') ? m.params!.protocolVersion : VERSIONS[0], capabilities: { tools: {} }, serverInfo: { name: 'sinai-taxi-esim', title: 'Sinai Taxi eSIM', version: '1.0.0' }, instructions: 'Read only. Prices are live. The traveller buys on the website, with an account.' } });
    case 'ping': return say(m.id, { result: {} });
    case 'tools/list': return say(m.id, { result: { tools: TOOLS } });
    case 'tools/call': {
      const a = m.params?.arguments ?? {};
      if (m.params?.name === 'list_destinations') return answer(m.id, await publicDestinations());
      if (m.params?.name === 'how_it_works') return answer(m.id, { steps: STEPS.map((x) => ({ step: x.t, about: x.s })), questions: [...HOW_FAQ, ...FIXES, ...TROUBLE].map((x) => ({ question: x.q, answer: x.a })), whatsapp: COMPANY.whatsapp, email: COMPANY.email, buy_at: settings.site });
      if (m.params?.name === 'get_plans') { const r = await publicPlans(String(a.country ?? '')); return r.ok ? answer(m.id, r.data) : answer(m.id, null, r.message); }
      return wrong(m.id, -32602, 'There is no such tool.');
    }
    default: return wrong(m.id, -32601, 'This method is not known.');
  }
}
export const OPTIONS = () => new Response(null, { status: 204, headers: H });
export const GET = () => new Response('This address answers MCP messages sent with POST.\n', { status: 405, headers: { ...H, allow: 'POST, OPTIONS' } });
