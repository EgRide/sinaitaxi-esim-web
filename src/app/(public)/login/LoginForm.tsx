'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { loginAction, type LoginState } from '@/lib/customer-actions';
import { Problem } from '@/ui/client';
import { Field } from '@/ui/form';
import { Btn } from '@/ui/kit';

const initial: LoginState = {};

export const LoginForm: React.FC<{ next: string; email?: string }> = ({ next, email = '' }) => {
  const [state, action, pending] = useActionState(loginAction, initial);
  /* Kept here: React empties a form after its action, and a wrong password must not cost the address too. */
  const [mail, setMail] = useState(email);
  return <form action={action} className="flex flex-col gap-16">
    <input type="hidden" name="next" value={next} />
    <Field look="site" label="Email" icon="mail" type="email" name="email" autoComplete="username" required placeholder="you@example.com" value={mail} onChange={(e) => setMail(e.target.value)} />
    <Field look="site" label="Password" icon="lock" type="password" name="password" autoComplete="current-password" required />
    <Link href="/forgot-password" className="-mt-8 flex min-h-44 items-center self-end t-14 font-semibold text-ink hover:underline">Forgot password?</Link>
    <Problem error={state?.error} />
    <Btn type="submit" h={54} full busy={pending} disabled={pending} icon={pending ? 'refresh-cw' : undefined} after={pending ? undefined : 'arrow-right'}>{pending ? 'Signing in…' : 'Sign in'}</Btn>
  </form>;
};
