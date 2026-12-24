import 'server-only';
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const size = { width: 1200, height: 630 };
const file = (p: string) => readFile(join(process.cwd(), p));
const chip = (s: number, c: string, l: string) => <svg width={s} height={Math.round(s * 0.78)} viewBox="0 0 46 36" fill="none"><rect x="1" y="1" width="44" height="34" rx="8" fill={c} /><path d="M1 12h13M1 24h13M32 12h13M32 24h13M14 1v34M32 1v34M14 18h18" stroke={l} strokeWidth="2" /></svg>;
/** The picture shown when a page is shared: our logo, a title, a few facts and a SIM card. */
export const share = async (o: { over: string; title: string; facts: string[]; sim: [string, string] }) => {
  const [serif, sans, logo] = await Promise.all([file('src/fonts/fraunces-800.ttf'), file('src/fonts/inter-600.ttf'), file('public/brand/logo-on-dark.png')]);
  const z = o.title.length > 26 ? 66 : o.title.length > 14 ? 78 : 104;
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 48, padding: 72, background: 'linear-gradient(135deg, #2c44a8 0%, #0b1533 55%)', color: '#fff', fontFamily: 'Inter' }}>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', flex: 1 }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={`data:image/png;base64,${logo.toString('base64')}`} height={58} style={{ objectFit: 'contain', objectPosition: 'left', alignSelf: 'flex-start' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}><div style={{ fontSize: 30, color: '#a5b0cf' }}>{o.over}</div><div style={{ fontFamily: 'Fraunces', fontSize: z, lineHeight: 1.05, letterSpacing: '-0.03em' }}>{o.title}</div></div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>{o.facts.map((f) => <div key={f} style={{ display: 'flex', padding: '10px 20px', borderRadius: 999, background: '#1b2a5c', fontSize: 24 }}>{f}</div>)}</div>
      </div>
      <div style={{ width: 300, height: 380, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 34, borderRadius: '40px 110px 40px 40px', background: '#9fd3a0', color: '#0b1533' }}>{chip(84, '#0b1533', '#9fd3a0')}<div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><div style={{ fontFamily: 'Fraunces', fontSize: o.sim[0].length > 9 ? 40 : 56, lineHeight: 1 }}>{o.sim[0]}</div><div style={{ fontSize: 26 }}>{o.sim[1]}</div></div></div>
    </div>, { ...size, fonts: [{ name: 'Fraunces', data: serif, weight: 800 }, { name: 'Inter', data: sans, weight: 600 }] });
};
