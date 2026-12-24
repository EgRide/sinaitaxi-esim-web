'use server';
// "Switch account" on a plan: signs this customer out and comes back to the plan after the next sign-in.
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { CUSTOMER_TOKEN_COOKIE, CUSTOMER_USER_COOKIE } from './customer-auth';

export const switchAccountAction = async (form: FormData): Promise<void> => {
  const c = await cookies(); c.delete(CUSTOMER_TOKEN_COOKIE); c.delete(CUSTOMER_USER_COOKIE);
  const next = String(form.get('next') ?? '');
  /* Only a page of this site: never "//elsewhere". */
  redirect(`/login?next=${encodeURIComponent(/^\/(?![/\\])/.test(next) ? next : '/account')}`);
};
