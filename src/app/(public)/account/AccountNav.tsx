'use client';
import clsx from 'clsx';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logoutCustomerAction } from '@/lib/customer-actions';
import { Icon, type IconName } from '@/ui/kit';

const LIST: Array<[IconName, string, string]> = [['user', 'Profile', '/account'], ['card-sim', 'My eSIMs', '/account/esims'], ['settings', 'Settings', '/account/settings']];
const row = 'flex min-h-48 w-full items-center gap-10 r-16 px-16 t-15 font-semibold whitespace-nowrap';
export const AccountNav = () => { const p = usePathname(); return <nav aria-label="Account" className="no-bar flex flex-col gap-4 ph:-mx-18 ph:flex-row ph:overflow-x-auto ph:px-18 ph:py-4">{LIST.map(([i, n, h]) => <Link key={h} href={h} aria-current={p === h ? 'page' : undefined} className={clsx(row, 'ph:w-auto', p === h ? 'bg-primary text-onp' : 'hover:bg-fill')}><Icon name={i} size={18} />{n}</Link>)}<form action={logoutCustomerAction}><button type="submit" className={clsx(row, 'text-danger hover:bg-dsoft')}><Icon name="log-out" size={18} />Sign out</button></form></nav>; };
