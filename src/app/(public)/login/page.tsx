import type { Metadata } from 'next';
import clsx from 'clsx';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { isCustomerSignedIn } from '@/lib/customer-auth';
import { AuthFrame } from '@/site/AuthFrame';
import { safeNext } from '@/site/safeNext';
import { Notice, P } from '@/ui/kit';
import { GoogleSignInButton } from './GoogleSignInButton';
import { LoginForm } from './LoginForm';
import { SignUpForm } from './SignUpForm';

export const metadata: Metadata = {
  title: 'Sign in or create an account',
  description: 'Sign in to your Sinai Taxi account to buy an eSIM and manage your travel data plans.',
  alternates: { canonical: '/login' },
};

type Params = Promise<{ next?: string | string[]; mode?: string | string[]; email?: string | string[] }>;

export default async function CustomerLoginPage({ searchParams }: { searchParams: Params }) {
  const sp = await searchParams;
  if (await isCustomerSignedIn()) redirect('/account');
  const isSignUp = sp.mode === 'signup' || sp.mode === 'register'; const next = safeNext(sp.next);
  /* Set only by a sign-up that made the account but could not sign the customer in. */
  const email = typeof sp.email === 'string' ? sp.email.slice(0, 200) : '';
  const tab = (on: boolean, mode: string, name: string) => <Link href={`/login?${new URLSearchParams({ next, mode })}`} aria-current={on ? 'page' : undefined} className={clsx('flex min-h-44 flex-1 items-center justify-center rounded-full t-15 font-semibold', on ? 'bg-primary text-onp' : 'text-muted hover:text-fg')}>{name}</Link>;
  return <AuthFrame title={isSignUp ? <>One account, <em>every trip</em></> : <>Welcome <em>back</em></>} sub={isSignUp ? 'Your eSIMs, rides and receipts in one place, on the site and in the app.' : 'Sign in to buy an eSIM, open your QR codes and top up.'}>
    <nav aria-label="Sign in or sign up" className="flex gap-4 rounded-full bg-fill p-4">{tab(!isSignUp, 'signin', 'Sign in')}{tab(isSignUp, 'signup', 'Sign up')}</nav>
    <div className="flex flex-col gap-4"><h2 className="f-28">{isSignUp ? 'Create your account' : 'Sign in'}</h2><P>{isSignUp ? 'Same login works on the Sinai Taxi app for rides.' : 'Same account as the Sinai Taxi mobile app.'}</P></div>
    {!isSignUp && email && <Notice tone="green" icon="circle-check">Your account is ready. Sign in to continue. Your email is already filled in below.</Notice>}
    <GoogleSignInButton next={next} />{isSignUp ? <SignUpForm next={next} /> : <LoginForm next={next} email={email} />}
  </AuthFrame>;
}
