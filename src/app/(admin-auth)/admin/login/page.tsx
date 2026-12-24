import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import { LoginForm } from './LoginForm';
import '../../../admin.css';

export const metadata = { title: 'Admin · Sign in', robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <div className={`${GeistSans.variable} ${GeistMono.variable} font-sans min-h-screen bg-ink-50 flex items-center justify-center p-6`}>
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-soft border border-ink-100 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <h1><img src="/brand/logo-on-light.png" alt="Sinai Taxi eSIM" width={175} height={26} /></h1>
              <p className="mt-2 text-xs text-ink-500 font-medium">eSIM team dashboard</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold tracking-tight mb-1">Sign in</h2>
          <p className="text-sm text-ink-500 mb-6">
            Use your sinaitaxi.com admin credentials.
          </p>

          <LoginForm />
        </div>

        <p className="text-center text-xs text-ink-400 mt-4">
          Not staff?{' '}
          {/* A full page load: the website has its own style sheet. */}
          <a href="/" className="font-semibold text-ink-600 hover:text-ink-900">
            Back to the eSIM store
          </a>
        </p>
      </div>
    </div>
  );
}
