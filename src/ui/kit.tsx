// Shared parts, drawn as in the approved designs. Nothing here needs the browser: pages on the server use them too.
import Link from 'next/link';
import clsx from 'clsx';
import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import type { CarKind, IconName } from './iconNames';

export type { CarKind, IconName };
export type Tone = 'green' | 'blue' | 'warn' | 'danger' | 'grey' | 'navy' | 'leaf' | 'onnavy' | 'solid' | 'white';
export const TONE: Record<Tone, string> = {
  green: 'bg-lsoft text-green', blue: 'bg-psoft text-ink', warn: 'bg-wsoft text-warn', danger: 'bg-dsoft text-danger', grey: 'bg-fill text-muted', navy: 'bg-navy text-onn',
  leaf: 'bg-leaf text-onleaf', onnavy: 'bg-navy2 text-nleaf', solid: 'bg-primary text-onp', white: 'bg-surface text-fg shadow-sm',
};

export const Icon = ({ name, size = 20, w = 2, className }: { name: IconName; size?: number; w?: number; className?: string }) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={clsx('block flex-none', className)}><use href={`/sprite.svg#${name}`} /></svg>
);
const CAR_H: Record<CarKind, number> = { sedan: 116, van: 124, minibus: 128, minivan: 122 };
export const Car = ({ kind = 'sedan', width = 200, label, className, style }: { kind?: CarKind; width?: number; label?: string; className?: string; style?: CSSProperties }) => (
  <svg width={width} height={Math.round((width * CAR_H[kind]) / 320)} fill="none" className={clsx('block flex-none', className)} style={style} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}><use href={`/sprite.svg#car-${kind}`} /></svg>
);

/** The mobile apps' logo. `navy` is for blocks that are always dark; `auto` follows light and dark. Same sizes as in the apps. */
export const Logo = ({ width = 132, on = 'auto', className }: { width?: number; on?: 'auto' | 'navy'; className?: string }) => {
  const h = Math.round((width * 94) / 631); const dw = Math.round(width * 1.22); const dh = Math.round((dw * 164) / 722);
  return (
    <span role="img" aria-label="Sinai Taxi" className={clsx('relative block flex-none', on === 'navy' ? 'logo-navy' : 'logo-auto', className)} style={{ width, height: h }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="logo-light" src="/brand/logo-on-light.png" alt="" width={width} height={h} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="logo-dark absolute max-w-none" src="/brand/logo-on-dark.png" alt="" width={dw} height={dh} style={{ left: -Math.round(width * 0.1), top: Math.round((h - dh) / 2) }} />
    </span>
  );
};

export type BtnKind = 'primary' | 'soft' | 'white' | 'line' | 'navy' | 'danger' | 'leaf' | 'ghost' | 'onnavy';
const KIND: Record<BtnKind, string> = {
  primary: 'bg-primary text-onp shadow-btn hover:brightness-110', soft: 'bg-psoft text-ink hover:brightness-95', white: 'bg-surface text-fg shadow-sm', line: 'bg-surface text-fg border border-line hover:bg-fill', navy: 'bg-navy text-onn',
  danger: 'bg-dsoft text-danger hover:brightness-95', leaf: 'bg-leaf text-onleaf', ghost: 'bg-transparent text-ink hover:bg-psoft', onnavy: 'bg-navy2 text-onn',
};
export interface BtnLook { kind?: BtnKind; icon?: IconName; after?: IconName; h?: 44 | 48 | 54 | 56 | 64; full?: boolean; busy?: boolean; children?: ReactNode; className?: string }
export const btnClass = ({ kind = 'primary', h = 44, full, className }: BtnLook, off = false) =>
  clsx('inline-flex flex-none items-center justify-center gap-10 rounded-full font-semibold whitespace-nowrap', h >= 48 ? 'px-22 t-16' : 'px-16 t-14', full && 'w-full', off ? 'bg-line text-soft' : KIND[kind], className);
/** A real button, or a real link when it goes somewhere. */
export const Btn = ({ kind, icon, after, h = 44, full, busy, children, className, href, ...rest }: BtnLook & { href?: string; target?: string } & Omit<ComponentProps<'button'>, 'children' | 'className'>) => {
  const look = { kind, h, full, className };
  const inner = <>{icon && <Icon name={busy ? 'refresh-cw' : icon} size={h >= 48 ? 20 : 17} className={busy ? 'animate-spin' : undefined} />}{children}{after && <Icon name={after} size={h >= 48 ? 20 : 17} />}</>;
  if (href && !rest.disabled) {
    const { target } = rest as { target?: string };
    const ext = /^(https?:|mailto:|tel:)/.test(href);
    return ext ? <a href={href} target={target} rel={target ? 'noopener' : undefined} className={btnClass(look)} style={{ minHeight: h }}>{inner}</a> : <Link href={href} className={btnClass(look)} style={{ minHeight: h }}>{inner}</Link>;
  }
  const { target: _t, ...b } = rest as { target?: string } & ComponentProps<'button'>;
  return <button type="button" {...b} disabled={b.disabled || busy} aria-busy={busy || undefined} className={btnClass(look, b.disabled || busy)} style={{ minHeight: h, ...b.style }}>{inner}</button>;
};
export const IconBtn = ({ icon, label, kind = 'fill', className, href, size = 20, ...rest }: { icon: IconName; label: string; kind?: 'fill' | 'soft' | 'surface' | 'ghost' | 'navy' | 'primary'; size?: number; href?: string } & Omit<ComponentProps<'button'>, 'children'>) => {
  const c = clsx('inline-flex size-44 flex-none items-center justify-center rounded-full disabled:opacity-50', { fill: 'bg-fill text-fg', soft: 'bg-psoft text-ink', surface: 'bg-surface text-fg shadow-sm', ghost: 'bg-transparent hover:bg-fill', navy: 'bg-navy2 text-onn', primary: 'bg-primary text-onp' }[kind], className);
  return href ? <Link href={href} aria-label={label} title={label} className={c}><Icon name={icon} size={size} /></Link> : <button type="button" aria-label={label} title={label} className={c} {...rest}><Icon name={icon} size={size} /></button>;
};
export const TextLink = ({ href, children, icon, after, className }: { href: string; children: ReactNode; icon?: IconName; after?: IconName; className?: string }) => (
  <Link href={href} className={clsx('inline-flex min-h-44 items-center gap-6 t-14 font-semibold text-ink hover:underline', className)}>{icon && <Icon name={icon} size={16} />}{children}{after && <Icon name={after} size={16} />}</Link>
);

export const Badge = ({ tone = 'green', icon, dot, children, className }: { tone?: Tone; icon?: IconName; dot?: boolean; children: ReactNode; className?: string }) => (
  <span className={clsx('inline-flex min-h-28 flex-none items-center gap-6 rounded-full px-11 t-13 font-semibold whitespace-nowrap', TONE[tone], className)}>{dot && <span className="size-7 flex-none rounded-full bg-current" />}{icon && <Icon name={icon} size={14} w={2.4} />}{children}</span>
);
export const Disc = ({ icon, tone = 'blue', s = 44, size = 20, className }: { icon: IconName; tone?: Tone; s?: number; size?: number; className?: string }) => (
  <span aria-hidden="true" className={clsx('inline-flex flex-none items-center justify-center rounded-full', TONE[tone], className)} style={{ width: s, height: s }}><Icon name={icon} size={size} /></span>
);
export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]!.toUpperCase()).join('') || '?';
export const Avatar = ({ name, s = 38, tone = 'leaf' }: { name: string; s?: number; tone?: Tone }) => (
  <span aria-hidden="true" className={clsx('inline-flex flex-none items-center justify-center rounded-full font-bold', TONE[tone])} style={{ width: s, height: s, fontSize: Math.round(s * 0.34) }}>{initials(name)}</span>
);

export const H1 = ({ children, z = 56, className }: { children: ReactNode; z?: number; className?: string }) => <h1 className={clsx('font-serif font-extrabold tracking-[-.03em] leading-[1.03] text-balance', className)} style={{ fontSize: `clamp(${Math.min(z, 34)}px, ${(z / 11).toFixed(2)}vw, ${z}px)` }}>{children}</h1>;
export const H2 = ({ children, sub, right, z = 38 }: { children: ReactNode; sub?: ReactNode; right?: ReactNode; z?: number }) => (
  <div className="flex items-end justify-between gap-16 self-start ph:flex-col ph:items-stretch" style={right ? { alignSelf: 'stretch' } : undefined}><div className="flex flex-col gap-8"><h2 className="font-serif font-extrabold tracking-[-.03em] leading-[1.08] text-balance" style={{ fontSize: `clamp(${Math.min(z, 28)}px, ${(z / 9).toFixed(2)}vw, ${z}px)` }}>{children}</h2>{sub && <p className="max-w-640 t-16 leading-[1.55] text-muted">{sub}</p>}</div>{right}</div>
);
export const H3 = ({ children, z = 20, className, id }: { children: ReactNode; z?: number; className?: string; id?: string }) => <h3 id={id} className={clsx('font-serif font-extrabold tracking-[-.02em] leading-[1.2]', className)} style={{ fontSize: z }}>{children}</h3>;
export const P = ({ children, className }: { children: ReactNode; className?: string }) => <p className={clsx('leading-[1.55] text-muted', className ?? 't-15')}>{children}</p>;

export const Crumbs = ({ items }: { items: Array<{ name: string; href?: string }> }) => (
  <nav aria-label="Breadcrumb"><ol className="flex flex-wrap items-center gap-8 t-14 font-medium text-muted">{items.map((x, i) => (
    <li key={i} className="flex items-center gap-8">{i > 0 && <Icon name="chevron-right" size={14} />}{x.href ? <Link href={x.href} className="inline-flex min-h-44 items-center hover:underline">{x.name}</Link> : <span aria-current="page" className="text-fg">{x.name}</span>}</li>
  ))}</ol></nav>
);

export const Card = ({ children, className, pad = 22 }: { children: ReactNode; className?: string; pad?: number }) => <div className={clsx('flex flex-col r-26 border border-line bg-surface', className)} style={{ padding: pad }}>{children}</div>;
export const NavyCard = ({ children, className }: { children: ReactNode; className?: string }) => <div className={clsx('navy-bg on-navy flex flex-col r-26 p-24', className)}>{children}</div>;

const NTONE = { ...TONE, grey: 'bg-surface text-muted border border-line' };
export const Notice = ({ tone = 'blue', icon = 'info', title, children, action, live }: { tone?: Tone; icon?: IconName; title?: ReactNode; children?: ReactNode; action?: ReactNode; live?: boolean }) => (
  <div role={live ? (tone === 'danger' ? 'alert' : 'status') : undefined} className={clsx('flex items-center justify-between gap-14 r-18 px-16 py-14 ph:flex-col ph:items-stretch', NTONE[tone])}>
    <span className="flex items-start gap-10 t-14 font-medium"><Icon name={icon} size={18} className="mt-2" /><span className="flex flex-col gap-2">{title && <span className="font-bold">{title}</span>}{children && <span>{children}</span>}</span></span>{action && <span className="flex flex-none flex-wrap gap-8">{action}</span>}
  </div>
);
export const Empty = ({ icon, title, children, action, tone = 'blue', level = 2 }: { icon: IconName; title: ReactNode; children?: ReactNode; action?: ReactNode; tone?: Tone; level?: 1 | 2 }) => {
  const T = level === 1 ? 'h1' : 'h2';
  return <div className="flex flex-col items-center gap-10 r-20 border border-line bg-surface px-24 py-44 text-center"><Disc icon={icon} tone={tone} s={56} size={24} /><T className="f-22">{title}</T>{children && <p className="max-w-440 t-15 text-muted">{children}</p>}{action && <div className="mt-4 flex flex-wrap justify-center gap-10">{action}</div>}</div>;
};
export const KV = ({ items }: { items: Array<[label: ReactNode, value: ReactNode] | false | null | undefined> }) => (
  <dl className="flex flex-col">{items.filter((x): x is [ReactNode, ReactNode] => Boolean(x)).map(([a, b], i) => <div key={i} className={clsx('flex items-start justify-between gap-16 py-10', i > 0 && 'border-t border-line')}><dt className="t-14 text-muted">{a}</dt><dd className="min-w-0 text-right t-14 font-semibold break-words">{b}</dd></div>)}</dl>
);
export const Skeleton = ({ rows = 3, tiles = 4 }: { rows?: number; tiles?: number }) => (
  <div role="status" aria-label="Loading" className="flex animate-pulse flex-col gap-14 r-20 border border-line bg-surface p-20"><span className="h-26 w-[38%] r-8 bg-line" /><span className="h-14 w-[62%] r-8 bg-line" />{tiles > 0 && <span className="grid grid-cols-4 gap-12 ph:grid-cols-2">{Array.from({ length: tiles }, (_, i) => <span key={i} className="h-72 r-14 bg-fill" />)}</span>}{Array.from({ length: rows }, (_, i) => <span key={i} className="h-40 r-10 bg-line" />)}</div>
);

export const Faq = ({ items }: { items: Array<{ q: string; a: ReactNode }> }) => (
  <div className="flex flex-col gap-10">{items.map((x, i) => (
    <details key={x.q} open={i === 0} className="group r-24 border border-line bg-surface px-22"><summary className="flex min-h-60 cursor-pointer items-center justify-between gap-12"><h3 className="t-16 font-semibold">{x.q}</h3><Icon name="plus" size={20} className="text-ink transition-transform group-open:rotate-45" /></summary><div className="pb-20 leading-[1.6] text-muted">{x.a}</div></details>
  ))}</div>
);
export const Tick = ({ children, tone = 'text-green' }: { children: ReactNode; tone?: string }) => <span className="flex items-start gap-8 t-14 font-medium"><Icon name="check" size={16} w={2.6} className={clsx('mt-2', tone)} /><span>{children}</span></span>;
