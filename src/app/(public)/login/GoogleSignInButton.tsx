'use client';

// "Continue with Google" button. Uses the sinaitaxi PHP redirect
// flow: we ask the eSIM API for the upstream URL (which proxies
// PHP's /auth/google/url) and bounce the browser there. After
// Google auth, PHP redirects to its /auth/google/callback which
// processes the code and is expected to bounce back to a frontend
// URL with the session token in a query param.
//
// DISABLED by default — set NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED=1
// on Vercel ONLY after the PHP team has wired the post-callback
// redirect to esim.sinaitaxi.com/login/google-complete. Until then
// clicking the button would leave the user staring at a JSON
// blob on the PHP host, so the button must stay hidden.
import { useState } from 'react';
import { Problem } from '@/ui/client';
import { Btn } from '@/ui/kit';

const ENABLED = process.env.NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED === '1';

export const GoogleSignInButton: React.FC<{ next: string }> = ({ next }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!ENABLED) return null;

  const onClick = async () => {
    setError(null);
    setBusy(true);
    try {
      const base = (process.env.NEXT_PUBLIC_API_BASE_URL ?? '').replace(/\/$/, '');
      const res = await fetch(`${base}/v1/customer/google/url`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const body = (await res.json()) as { url?: string };
      if (!body.url) throw new Error('No Google URL returned');
      // Remember where to send the user after the round-trip.
      try {
        sessionStorage.setItem('sinaitaxi:googleNext', next);
      } catch { /* private mode — ignore */ }
      window.location.href = body.url;
    } catch (err) {
      setBusy(false);
      setError(`Google sign-in did not open: ${(err as Error).message}. Use your email instead.`);
    }
  };

  return <div className="flex flex-col gap-16"><Btn kind="line" h={54} full onClick={() => void onClick()} disabled={busy}><GoogleGlyph />{busy ? 'Redirecting…' : 'Continue with Google'}</Btn><Problem error={error} />
    <div className="flex items-center gap-12 t-13 font-semibold text-muted"><span className="h-1 flex-1 bg-line" />or use email<span className="h-1 flex-1 bg-line" /></div></div>;
};

const GoogleGlyph: React.FC = () => (
  <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden>
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-11.3 8 12 12 0 1 1 8-21l5.7-5.6A20 20 0 1 0 44 24c0-1.2-.1-2.4-.4-3.5Z" />
    <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8A12 12 0 0 1 24 12c3 0 5.7 1.2 7.8 3l5.7-5.6A20 20 0 0 0 6.3 14.7Z" />
    <path fill="#4CAF50" d="M24 44a20 20 0 0 0 13.6-5.3l-6.3-5.3a12 12 0 0 1-17.7-6.4l-6.6 5A20 20 0 0 0 24 44Z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.4l6.3 5.3A19.8 19.8 0 0 0 44 24c0-1.2-.1-2.4-.4-3.5Z" />
  </svg>
);
