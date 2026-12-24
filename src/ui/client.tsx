'use client';
import clsx from 'clsx';
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Icon, IconBtn, Notice } from './kit';

/** The browser's own dialog: focus stays inside, Escape closes, the page behind is still. `side` = a panel from the right (full screen on a phone). */
export const Dialog = ({ open, onClose, title, sub, children, foot, width = 520, side, busy }: { open: boolean; onClose: () => void; title: ReactNode; sub?: ReactNode; children?: ReactNode; foot?: ReactNode; width?: number; side?: boolean; busy?: boolean }) => {
  const ref = useRef<HTMLDialogElement>(null); const id = useId();
  /* The window is taken out of the page when it closes, so the browser cannot give the focus back by itself. */
  useEffect(() => { const d = ref.current; if (!open || !d) return; const from = document.activeElement; if (!d.open) d.showModal(); return () => { if (from instanceof HTMLElement && from.isConnected) from.focus(); }; }, [open]);
  if (!open) return null;
  return (
    <dialog ref={ref} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); if (!busy) onClose(); }} onClick={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}
      className={clsx('border border-line bg-surface p-0 text-fg shadow-lg', side ? 'my-0 mr-0 ml-auto h-dvh max-h-dvh max-w-full rounded-l-[26px] ph:rounded-none' : 'm-auto max-h-[92dvh] max-w-[calc(100vw-24px)] r-26')} style={{ width }}>
      <div className={clsx('flex flex-col gap-16 p-24 ph:p-18', side && 'min-h-full')}>
        <div className="flex items-start justify-between gap-12"><div className="flex flex-col gap-4 pt-6"><h2 id={id} className="f-22">{title}</h2>{sub && <p className="t-14 text-muted">{sub}</p>}</div><IconBtn icon="x" label="Close" onClick={onClose} disabled={busy} /></div>
        {children}{foot && <div className={clsx('flex flex-wrap justify-end gap-10 ph:flex-col-reverse ph:items-stretch', side && 'mt-auto border-t border-line pt-16')}>{foot}</div>}
      </div>
    </dialog>
  );
};
export const Problem = ({ error, className }: { error: string | null | undefined; className?: string }) => (error ? <div className={className}><Notice live tone="danger" icon="circle-alert">{error}</Notice></div> : null);

/** A quiet "done" line at the bottom of the screen: `const say = useSay(); say('Saved.')`. */
export const useSay = () => useCallback((message: string) => { window.dispatchEvent(new CustomEvent('stx:say', { detail: message })); }, []);
export const Sayer = () => {
  const [m, set] = useState<string | null>(null);
  useEffect(() => { let t: ReturnType<typeof setTimeout>; const on = (e: Event) => { set((e as CustomEvent<string>).detail); clearTimeout(t); t = setTimeout(() => set(null), 5000); }; window.addEventListener('stx:say', on); return () => { window.removeEventListener('stx:say', on); clearTimeout(t); }; }, []);
  return <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-16">{m && <span className="flex items-center gap-10 rounded-full bg-navy px-20 py-12 t-14 font-semibold text-onn shadow-lg"><Icon name="circle-check" size={18} className="text-nleaf" />{m}</span>}</div>;
};

export const CopyBtn = ({ text, label = 'Copy' }: { text: string; label?: string }) => { const say = useSay(); return <IconBtn icon="copy" size={17} kind="surface" label={label} onClick={() => { void navigator.clipboard?.writeText(text).then(() => say('Copied.')); }} />; };

export const ThemeBtn = ({ navy }: { navy?: boolean }) => {
  const [dark, set] = useState<boolean | null>(null);
  useEffect(() => { const t = document.documentElement.dataset.theme; set(t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches); }, []);
  return <IconBtn icon={dark ? 'sun' : 'moon'} size={19} kind={navy ? 'navy' : 'ghost'} label={dark ? 'Light look' : 'Dark look'} onClick={() => { const next = !dark; document.documentElement.dataset.theme = next ? 'dark' : 'light'; try { localStorage.setItem('stx-look', next ? 'dark' : 'light'); } catch { /* private window */ } set(next); }} />;
};
