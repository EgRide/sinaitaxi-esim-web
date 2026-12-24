// The customer's own pages. The layout keeps signed-out visitors out: they sign in and come back.
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { customerUser, isCustomerSignedIn } from '@/lib/customer-auth';
import { Wrap } from '@/site/parts';
import { PRIVATE } from '@/site/private';
import { Avatar, Card } from '@/ui/kit';
import { AccountNav } from './AccountNav';

export const metadata: Metadata = PRIVATE;

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  if (!(await isCustomerSignedIn())) redirect('/login?next=/account');
  const user = await customerUser();
  const displayName =
    user?.fullName?.trim() ||
    [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim() ||
    user?.email ||
    'Account';
  return <Wrap className="grid grid-cols-[260px_1fr] items-start gap-28 pt-32 pb-64 ph:grid-cols-1 ph:gap-18 ph:pt-20">
    <aside className="min-w-0 desk:sticky desk:top-90"><Card pad={18} className="gap-10 ph:!border-0 ph:!bg-transparent ph:!p-0"><div className="flex flex-col gap-10 ph:flex-row ph:items-center"><Avatar name={displayName} s={52} /><div className="flex min-w-0 flex-col gap-2"><p className="f-20 break-words">{displayName}</p>{user?.email && <p className="overflow-hidden t-13 text-ellipsis text-muted">{user.email}</p>}</div></div><hr className="my-4 border-line ph:hidden" /><AccountNav /></Card></aside>
    <div className="flex min-w-0 flex-col gap-22">{children}</div></Wrap>;
}
