'use client';

// Single-field form: customer types their email, we POST through
// our /v1/customer/forget-password proxy to sinaitaxi PHP, then
// flip the surface to a "Check your inbox" confirmation. The
// success state is shown unconditionally on a 200 response —
// PHP returns the same envelope whether the account exists or
// not (to avoid user enumeration) so we mirror that.
import { useActionState, useState } from 'react';
import { forgetPasswordAction, type ForgetPasswordState } from '@/lib/customer-actions';
import { Nums } from '@/site/parts';
import { Problem } from '@/ui/client';
import { Field } from '@/ui/form';
import { Btn, Disc, P } from '@/ui/kit';

const initial: ForgetPasswordState = {};

export const ForgotPasswordForm: React.FC = () => {
  const [state, action, pending] = useActionState(forgetPasswordAction, initial);

  const [mail, setMail] = useState('');
  if (state?.sent) return <div role="status" className="flex flex-col gap-14"><Disc icon="mail-check" tone="green" s={52} size={24} /><h2 className="f-28">Check your inbox</h2>
    <P>{state.email ? <>If an account exists for <strong className="text-fg">{state.email}</strong>, we’ve sent a link to reset your password.</> : 'We’ve sent you a link to reset your password if an account exists for that email.'}</P><h3 className="t-15 font-bold">What happens next</h3>
    <Nums z={14} items={['Click the link in the email we just sent you.', 'You’ll land on the reset page, right here.', 'Choose a new password and confirm.', 'Sign in with the new password. It works on both the eSIM site and the Sinai Taxi mobile app.']} />
    <P className="t-14">Don’t see the email? Check your spam folder, or <button type="button" onClick={() => window.location.reload()} className="-my-12 min-h-44 font-semibold text-ink underline">try again</button>.</P></div>;
  return <form action={action} className="flex flex-col gap-16"><h2 className="f-28">Get a reset link</h2>
    <Field look="site" label="Email" icon="mail" type="email" name="email" autoComplete="email" required placeholder="you@example.com" value={mail} onChange={(e) => setMail(e.target.value)} /><Problem error={state?.error} />
    <Btn type="submit" h={54} full busy={pending} disabled={pending} icon={pending ? 'refresh-cw' : undefined} after={pending ? undefined : 'arrow-right'}>{pending ? 'Sending link…' : 'Send reset link'}</Btn></form>;
};
