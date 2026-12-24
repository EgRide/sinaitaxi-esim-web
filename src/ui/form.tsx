'use client';
import clsx from 'clsx';
import { useId, useState, type ComponentProps, type ReactNode } from 'react';
import { Icon, IconBtn, type IconName } from './kit';

interface Around { label: string; help?: ReactNode; error?: string | null; required?: boolean; className?: string; hideLabel?: boolean }
const Wrap = ({ label, help, error, className, id, children, hideLabel }: Around & { id: string; children: ReactNode }) => (
  <div className={clsx('flex min-w-0 flex-col gap-6', className ?? 'flex-1')}><label htmlFor={id} className={clsx('t-13 font-semibold', hideLabel && 'sr-only')}>{label}</label>{children}
    {error ? <p id={`${id}-e`} role="alert" className="flex items-start gap-6 t-13 font-medium text-danger"><Icon name="circle-alert" size={14} className="mt-3" />{error}</p> : help ? <p id={`${id}-h`} className="t-13 text-muted">{help}</p> : null}</div>
);
const about = (id: string, error?: string | null, help?: ReactNode) => ({ 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${id}-e` : help ? `${id}-h` : undefined });
/** `site` = the tall round fields of the website; otherwise the dashboard's. */
type Look = 'dash' | 'site';
const box = (look: Look, error?: string | null, disabled?: boolean) => clsx('flex items-center gap-8 border focus-within:border-primary focus-within:ring-2 focus-within:ring-primary', look === 'site' ? 'min-h-54 r-27 bg-inp px-18 t-16' : 'min-h-44 r-14 px-14 t-14', look === 'dash' && (disabled ? 'bg-fill' : 'bg-surface'), error ? 'border-danger' : 'border-iline', 'font-medium');

export const Field = ({ label, help, error, required, className, hideLabel, icon, prefix, suffix, look = 'dash', ...rest }: Around & { icon?: IconName; prefix?: ReactNode; suffix?: ReactNode; look?: Look } & Omit<ComponentProps<'input'>, 'prefix'>) => {
  const id = useId(); const [seen, see] = useState(false); const secret = rest.type === 'password';
  return <Wrap {...{ label, help, error, required, className, hideLabel }} id={id}><span className={box(look, error, rest.disabled)}>{icon && <Icon name={icon} size={18} className="text-soft" />}{prefix}<input id={id} required={required} {...about(id, error, help)} {...rest} type={secret && seen ? 'text' : rest.type} className="w-full min-w-0 flex-1 border-0 bg-transparent py-10 text-fg outline-none" />{suffix && <span className="t-13 whitespace-nowrap text-muted">{suffix}</span>}{secret && <IconBtn icon={seen ? 'eye-off' : 'eye'} label={seen ? 'Hide password' : 'Show password'} kind="ghost" className="-mr-10" onClick={() => see(!seen)} />}</span></Wrap>;
};
export interface Option { value: string; label: string; disabled?: boolean }
export const Select = ({ label, help, error, required, className, hideLabel, options, look = 'dash', placeholder, icon, ...rest }: Around & { options: Option[]; look?: Look; placeholder?: string; icon?: IconName } & Omit<ComponentProps<'select'>, 'children'>) => {
  const id = useId();
  return <Wrap {...{ label, help, error, required, className, hideLabel }} id={id}><span className={clsx(box(look, error, rest.disabled), 'relative')}>{icon && <Icon name={icon} size={18} className="text-soft" />}<select id={id} required={required} {...about(id, error, help)} {...rest} className="w-full min-w-0 flex-1 cursor-pointer appearance-none border-0 bg-transparent py-10 pr-22 text-ellipsis text-fg outline-none">{placeholder !== undefined && <option value="">{placeholder}</option>}{options.map((o) => <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>)}</select><Icon name="chevron-down" size={16} className="pointer-events-none absolute right-14 text-soft" /></span></Wrap>;
};
export const Check = ({ children, sub, className, ...rest }: { children: ReactNode; sub?: ReactNode } & Omit<ComponentProps<'input'>, 'type'>) => (
  <label className={clsx('flex min-h-44 cursor-pointer items-start gap-10 py-10 t-14 font-medium has-disabled:cursor-not-allowed has-disabled:opacity-60', className)}><input type="checkbox" {...rest} className="peer sr-only" /><span aria-hidden="true" className="flex size-22 flex-none items-center justify-center r-6 border-2 border-ctrl bg-surface text-transparent peer-checked:border-primary peer-checked:bg-primary peer-checked:text-onp peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary"><Icon name="check" size={14} w={3} /></span><span className="flex flex-col gap-2"><span>{children}</span>{sub && <span className="t-13 font-normal text-muted">{sub}</span>}</span></label>
);
/** Yes/no between a few words, in one round bar. */
export const Seg = <V extends string>({ label, value, onChange, items, look = 'solid', className }: { label: string; value: V; onChange: (v: V) => void; items: Array<{ value: V; label: ReactNode }>; look?: 'solid' | 'soft'; className?: string }) => (
  <div role="group" aria-label={label} className={clsx('flex gap-4 rounded-full p-4', look === 'solid' ? 'bg-fill' : 'border border-line bg-surface', className)}>{items.map((x) => <button key={x.value} type="button" aria-pressed={x.value === value} onClick={() => onChange(x.value)} className={clsx('flex min-h-44 flex-1 items-center justify-center gap-6 rounded-full px-14 t-14 font-semibold whitespace-nowrap', x.value === value ? (look === 'solid' ? 'bg-primary text-onp' : 'bg-psoft text-ink') : 'text-muted')}>{x.label}</button>)}</div>
);
