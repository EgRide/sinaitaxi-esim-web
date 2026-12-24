'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { api, type CompatibleDevice } from '@/lib/api';
import { Dialog } from '@/ui/client';
import { Seg } from '@/ui/form';
import { Badge, Btn, Icon, Notice, type BtnKind } from '@/ui/kit';

/* Asked once per visit; a failure is forgotten, so "Try again" really asks again. */
let devicePromise: Promise<CompatibleDevice[]> | null = null;
const loadDevices = () => (devicePromise ??= api.compatibleDevices().catch((e) => { devicePromise = null; throw e; }));
type Os = 'ios' | 'android' | 'all';
const bar = (w: string, h = 14) => <span className="block r-8 bg-line" style={{ width: w, height: h }} />;

export const CompatDialog = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const [devices, setDevices] = useState<CompatibleDevice[] | null>(null); const [error, setError] = useState(false); const [q, setQ] = useState(''); const [os, setOs] = useState<Os>('all'); const [n, again] = useState(0); const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (!open || devices) return; let on = true; setError(false); loadDevices().then((d) => on && setDevices(d), () => on && setError(true)); return () => { on = false; }; }, [open, devices, n]);
  useEffect(() => { if (open) requestAnimationFrame(() => input.current?.focus()); }, [open]);
  const matches = useMemo(() => { const t = q.trim().toLowerCase(); return (devices ?? []).filter((d) => os === 'all' || d.os.toLowerCase() === os).filter((d) => !t || d.name.toLowerCase().includes(t) || d.brand.toLowerCase().includes(t) || `${d.brand} ${d.name}`.toLowerCase().includes(t)).slice(0, 200); }, [devices, q, os]);
  const brands = useMemo(() => { const m = new Map<string, CompatibleDevice[]>(); for (const d of matches) m.set(d.brand, [...(m.get(d.brand) ?? []), d]); return [...m].sort(([a], [b]) => a.localeCompare(b)); }, [matches]);
  return <Dialog open={open} onClose={onClose} title="Check device compatibility" sub="eSIM works on most phones from 2018 onwards. Search for your exact model below." width={560}>
    <label className="flex min-h-54 items-center gap-10 r-27 border-2 border-primary bg-inp px-18"><Icon name="search" size={18} className="text-ink" /><input ref={input} type="search" aria-label="Your phone" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. iPhone 14, Pixel 8, Galaxy S23" className="w-full min-w-0 flex-1 bg-transparent t-16 font-medium outline-none" /></label>
    <Seg<Os> label="Kind of phone" value={os} onChange={setOs} items={[{ value: 'all', label: 'All' }, { value: 'ios', label: 'iPhone' }, { value: 'android', label: 'Android' }]} />
    <div className="flex min-h-180 flex-col gap-18 overflow-y-auto ph:max-h-none desk:max-h-[44dvh]" tabIndex={0} role="region" aria-label="Phones that support eSIM">
      {error ? <Notice live tone="danger" icon="circle-alert" action={<Btn kind="white" icon="refresh-cw" onClick={() => again(n + 1)}>Try again</Btn>}>Couldn’t load the device list right now.</Notice>
        : !devices ? <div role="status" aria-label="Loading" className="flex animate-pulse flex-col gap-16">{['60%', '45%', '70%', '50%'].map((w) => <span key={w} className="flex items-center gap-12">{bar('20px', 20)}<span className="flex-1">{bar(w)}</span>{bar('56px', 24)}</span>)}</div>
        : matches.length === 0 ? <div role="status" className="flex flex-col gap-8 r-20 bg-fill p-18"><span className="t-16 font-bold">Hmm, “{q}” isn’t in the official list.</span><p className="t-14 leading-[1.55] text-muted">Our network partner’s list is partial. Most phones released after 2018 support eSIM even if they’re not listed. Open Settings, then About or General, on your phone and look for EID or eSIM. If you see either, the plan will work.</p></div>
        : brands.map(([brand, items]) => <section key={brand} className="flex flex-col gap-4"><h3 className="t-14 font-bold">{brand} <span className="text-muted">({items.length})</span></h3><ul className="flex flex-col">{items.map((d) => <li key={`${d.brand}-${d.name}-${d.os}`} className="flex min-h-44 items-center gap-10 border-t border-line"><Icon name="check" size={17} w={2.6} className="text-green" /><span className="flex-1 t-15 font-medium">{d.name}</span><Badge tone={d.os === 'ios' ? 'blue' : 'green'}>{d.os === 'ios' ? 'iOS' : 'Android'}</Badge></li>)}</ul></section>)}
    </div>
    <p className="border-t border-line pt-14 t-13 leading-[1.5] text-muted">Don’t see your model? Most phones from 2018 or later support eSIM. Open Settings, then About, and search for eSIM or EID.{devices && devices.length > 0 && <> <b>{devices.length} supported.</b></>}</p>
  </Dialog>;
};
/** A button that opens the phone check from anywhere. */
export const CompatBtn = ({ children, look = 'link', kind = 'primary' }: { children: string; look?: 'link' | 'button'; kind?: BtnKind }) => {
  const [open, set] = useState(false);
  return <>{look === 'link' ? <button type="button" onClick={() => set(true)} className="inline-flex min-h-44 items-center gap-8 self-start t-14 font-semibold text-ink hover:underline"><Icon name="smartphone" size={17} />{children}</button> : <Btn kind={kind} onClick={() => set(true)} after={kind === 'primary' ? 'arrow-right' : undefined}>{children}</Btn>}<CompatDialog open={open} onClose={() => set(false)} /></>;
};
