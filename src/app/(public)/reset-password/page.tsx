import type { Metadata } from 'next';
import { AuthFrame } from '@/site/AuthFrame';
import { PRIVATE } from '@/site/private';
import { ResetPasswordForm } from './ResetPasswordForm';

export const metadata: Metadata = {
  title: 'Choose a new password',
  description: 'Set a new password for your Sinai Taxi account.',
  /* The address carries a one-time code. */
  ...PRIVATE,
};

// The reset email PHP sends embeds a magic link pointing here with
// a `?code=` query string. We read it and hand it to the form as
// a hidden input so it travels with the server-action submission.
// If the query is missing (customer manually navigated here),
// the form renders gracefully with a "request a new link" hint.
type Params = Promise<{ code?: string; email?: string }>;

export default async function ResetPasswordPage({ searchParams }: { searchParams: Params }) {
  const sp = await searchParams;
  const code = sp.code ?? '';

  return <AuthFrame back={{ href: '/login', name: 'Back to sign in' }} title="Choose a new password" sub="Pick something at least 8 characters long. The new password also works in the Sinai Taxi mobile app: same account on both sides."><ResetPasswordForm code={code} /></AuthFrame>;
}
