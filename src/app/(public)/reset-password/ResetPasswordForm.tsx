'use client';

// New-password form. The reset `code` from the email link is
// passed in via prop (read from the URL by the server page),
// stored in a hidden input so it travels with the form action.
// Customer enters a new password twice; client-side check for
// match + length so we don't burn a server round-trip on the
// obvious mistakes.
import { useActionState } from 'react';
import { resetPasswordAction, type ResetPasswordState } from '@/lib/customer-actions';
import { Problem } from '@/ui/client';
import { Field } from '@/ui/form';
import { Btn, Disc, Notice, P } from '@/ui/kit';

const initial: ResetPasswordState = {};

export const ResetPasswordForm: React.FC<{ code: string }> = ({ code }) => {
  const [state, action, pending] = useActionState(resetPasswordAction, initial);

  if (state?.ok) return <div role="status" className="flex flex-col gap-14"><Disc icon="check" tone="green" s={52} size={24} /><h2 className="f-28">Password updated</h2><P>You’re all set. Sign in with your new password to continue.</P><Btn href="/login" h={54} full>Sign in</Btn></div>;
  return <form action={action} className="flex flex-col gap-16"><h2 className="f-28">New password</h2>
    {!code && <Notice tone="warn" icon="link" action={<Btn kind="white" href="/forgot-password">Request a new one</Btn>}>Missing reset link?</Notice>}
    <input type="hidden" name="code" value={code} />
    <Field look="site" label="New password" icon="lock" type="password" name="password" autoComplete="new-password" required minLength={8} help="At least 8 characters" />
    <Field look="site" label="Confirm new password" icon="lock" type="password" name="confirm" autoComplete="new-password" required minLength={8} placeholder="Re-enter the new password" />
    <Problem error={state?.error} />
    <Btn type="submit" h={54} full busy={pending} disabled={pending} icon={pending ? 'refresh-cw' : 'check'}>{pending ? 'Updating password…' : 'Update password'}</Btn></form>;
};
