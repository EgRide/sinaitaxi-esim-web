'use client';
import clsx from 'clsx';
import { useRouter } from 'next/navigation';
import { useId, useMemo, useState } from 'react';
import type { Country } from '@/lib/api';
import { fmtPrice } from '@/lib/price';
import { Btn, Icon } from '@/ui/kit';
import { Cc } from './parts';

/** Type a country or its two letters: up to 7 matches; Enter or Browse opens the marked one, or the first. */
export const SearchBox = ({ countries, initial = '' }: { countries: Country[]; initial?: string }) => {
  const router = useRouter(); const id = useId(); const [q, setQ] = useState(initial); const [open, setOpen] = useState(Boolean(initial)); const [at, setAt] = useState(-1); const [busy, setBusy] = useState(false);
  /* The two letters first, then names that begin with the words: Enter opens the first one, and “eg” means Egypt, not Bosnia & Herzegovina. */
  const matches = useMemo(() => { const t = q.trim().toLowerCase(); const far = (c: Country) => (c.code.toLowerCase() === t ? 0 : c.name.toLowerCase().startsWith(t) ? 1 : 2); return t ? countries.filter((c) => c.name.toLowerCase().includes(t) || c.code.toLowerCase().startsWith(t)).sort((a, b) => far(a) - far(b)).slice(0, 7) : []; }, [q, countries]);
  const go = (c?: Country) => { if (!c) return; setBusy(true); setOpen(false); router.push(`/destinations/${c.code.toLowerCase()}`); };
  const typed = q.trim().length > 0 && open; const none = typed && matches.length === 0 && countries.length > 0;
  return (
    <form role="search" className="relative w-full max-w-620" onSubmit={(e) => { e.preventDefault(); if (matches.length) go(matches[at] ?? matches[0]); else if (q.trim()) setOpen(true); else document.getElementById('all')?.scrollIntoView(); }}>
      <div className="flex items-center gap-8 r-36 bg-surface p-8 shadow-lg focus-within:ring-3 focus-within:ring-primary"><label className="flex min-h-56 min-w-0 flex-1 items-center gap-12 px-16 ph:px-10"><Icon name="search" size={20} className="text-ink" /><input type="search" name="q" autoComplete="off" role="combobox" aria-label="Search destination" aria-expanded={typed && matches.length > 0} aria-controls={id} aria-autocomplete="list" aria-activedescendant={typed && at >= 0 ? `${id}-${at}` : undefined} value={q} placeholder="Search a destination: Japan, US, Türkiye"
        onChange={(e) => { setQ(e.target.value); setOpen(true); setAt(-1); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && matches.length) { e.preventDefault(); setOpen(true); setAt((i) => (e.key === 'ArrowDown' ? (i + 1) % matches.length : (i <= 0 ? matches.length : i) - 1)); } }} className="w-full min-w-0 flex-1 bg-transparent t-16 font-medium text-ellipsis outline-none" /></label><Btn type="submit" h={56} after="arrow-right" busy={busy} className="ph:px-18">Browse</Btn></div>
      <ul id={id} role="listbox" aria-label="Matches" hidden={!typed || matches.length === 0} className="absolute inset-x-0 top-full z-20 mt-8 flex flex-col gap-2 r-24 bg-surface p-8 shadow-lg">{matches.map((c, i) => <li key={c.code} id={`${id}-${i}`} role="option" aria-selected={i === at} onMouseDown={(e) => { e.preventDefault(); go(c); }} onMouseEnter={() => setAt(i)} className={clsx('flex min-h-52 cursor-pointer items-center gap-12 r-16 px-14', i === at && 'bg-psoft')}><Cc code={c.code} s={36} /><span className="flex-1 t-15 font-semibold">{c.name}</span><span className="t-14 font-medium text-muted">from {fmtPrice(c.fromPrice, c.currency)}</span></li>)}</ul>
      <div role="status">{none && <div className="absolute inset-x-0 top-full z-20 mt-8 flex flex-col gap-4 r-24 bg-surface p-18 shadow-lg"><span className="t-16 font-bold">No destination matches “{q.trim()}”</span><span className="t-14 text-muted">Check the spelling, or try the two-letter country code, for example EG.</span></div>}</div>
    </form>
  );
};
