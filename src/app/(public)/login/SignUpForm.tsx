'use client';

// Sign-up form that talks to sinaitaxi PHP /register through our
// /v1/customer/register proxy. Field list matches the RegisterRequest
// schema in the OpenAPI doc:
//   first_name, last_name, email, password, password_confirmation
//   phone_number_country_code + phone_number
//   whatsapp_number_country_code + whatsapp_number (auto-mirrored from phone)
//   country_code   (ISO alpha-2 — PHP resolves country_id from this)
//   [gender]       optional, omitted from this form (lifestyle CTA)
//   [birth_date]   optional, omitted from this form (we ask later)
import { useActionState, useMemo, useState } from 'react';
import { registerAction, type RegisterState } from '@/lib/customer-actions';
import { COUNTRIES, COUNTRIES_BY_CODE } from '@/data/countries';
import Link from 'next/link';
import { Problem } from '@/ui/client';
import { Check, Field, Select } from '@/ui/form';
import { Btn, P } from '@/ui/kit';

const initial: RegisterState = {};
const DEFAULT_COUNTRY = 'EG';

export const SignUpForm: React.FC<{ next: string }> = ({ next }) => {
  const [state, action, pending] = useActionState(registerAction, initial);
  const [countryCode, setCountryCode] = useState(DEFAULT_COUNTRY);
  const [waSameAsPhone, setWaSameAsPhone] = useState(true);

  // The dial code defaults to the selected country's dialling
  // prefix; user can override (e.g. Egyptian customer with a UK SIM).
  const defaultDial = useMemo(
    () => COUNTRIES_BY_CODE[countryCode]?.dial ?? '20',
    [countryCode],
  );

  /* Kept here: React empties a form after its action, and one mistake must not cost ten answers. */
  const [v, setV] = useState({ firstName: '', lastName: '', email: '', phoneNumber: '', whatsappNumber: '' });
  const [dial, setDial] = useState<{ phone?: string; wa?: string }>({});
  const keep = (k: keyof typeof v) => ({ name: k, value: v[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value }) });
  const code = (name: string, label: string, k: 'phone' | 'wa') => <Field look="site" className="w-112 flex-none" label={label} prefix={<span aria-hidden="true" className="text-muted">+</span>} name={name} required inputMode="numeric" pattern="\d{1,4}" title="Numbers only, for example 20" value={dial[k] ?? defaultDial} onChange={(e) => setDial({ ...dial, [k]: e.target.value })} />;
  return <form action={action} className="flex flex-col gap-16">
    <input type="hidden" name="next" value={next} /><input type="hidden" name="countryCode" value={countryCode} />
    <div className="grid grid-cols-2 gap-14 ph:grid-cols-1"><Field look="site" label="First name" autoComplete="given-name" required placeholder="Ahmed" {...keep('firstName')} /><Field look="site" label="Last name" autoComplete="family-name" required placeholder="Hassan" {...keep('lastName')} /></div>
    <Field look="site" label="Email" icon="mail" type="email" autoComplete="email" required placeholder="you@example.com" {...keep('email')} />
    <Select look="site" label="Country" required value={countryCode} onChange={(e) => { setCountryCode(e.target.value); setDial({}); }} options={COUNTRIES.map((c) => ({ value: c.code, label: c.name }))} />
    <div className="flex items-end gap-10">{code('phoneCountryCode', 'Country code', 'phone')}<Field look="site" label="Phone number" type="tel" autoComplete="tel-national" inputMode="tel" required placeholder="1234567890" {...keep('phoneNumber')} /></div>
    <Check checked={waSameAsPhone} onChange={(e) => setWaSameAsPhone(e.target.checked)}>WhatsApp is the same as my phone number</Check>
    {waSameAsPhone ? <input type="hidden" name="whatsappSameAsPhone" value="1" /> : <div className="flex items-end gap-10">{code('whatsappCountryCode', 'Country code', 'wa')}<Field look="site" label="WhatsApp number" type="tel" inputMode="tel" required placeholder="1234567890" {...keep('whatsappNumber')} /></div>}
    <Field look="site" label="Password" icon="lock" type="password" name="password" autoComplete="new-password" required minLength={8} help="At least 8 characters" />
    <Problem error={state?.error} />
    <Btn type="submit" h={54} full busy={pending} disabled={pending} icon={pending ? 'refresh-cw' : undefined} after={pending ? undefined : 'arrow-right'}>{pending ? 'Creating your account…' : 'Create account'}</Btn>
    <P className="t-13">By creating an account you agree to the <Link href="/terms" className="font-semibold text-ink underline">Terms</Link> and <Link href="/privacy" className="font-semibold text-ink underline">Privacy Policy</Link>. We share sign-in with the Sinai Taxi rides product: one login for both.</P>
  </form>;
};
