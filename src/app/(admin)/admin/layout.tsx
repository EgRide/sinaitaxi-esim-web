// Admin shell: side rail + content area. Auth check happens
// inline — if the cookie is missing, redirect to /admin/login.
// The login page lives in a sibling route group (`(admin-auth)`)
// so it doesn't inherit this layout and can render bare.
import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LayoutDashboard, ListChecks, LogOut, Calculator, ShieldAlert } from 'lucide-react';
import { adminApi } from '@/lib/admin';
import { logoutAction } from '@/lib/admin-actions';
import '../../admin.css';

export const metadata = { title: 'Team dashboard', robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const hasToken = await adminApi.hasToken();
  if (!hasToken) redirect('/admin/login');
  /* How many payments wait for a person: shown on the menu so none sits unseen. Never blocks the page. */
  const waiting = (await adminApi.paymentReviews('open').catch(() => null))?.reviews.length ?? 0;

  return (
    <div className={`${GeistSans.variable} ${GeistMono.variable} font-sans min-h-screen bg-ink-50 flex`}>
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col bg-white border-r border-ink-100">
        <div className="px-6 py-6 border-b border-ink-100">
          <Link href="/admin" className="flex items-center gap-2.5 group">
            <div className="leading-tight">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo-on-light.png" alt="Sinai Taxi" width={148} height={22} />
              <div className="mt-2 text-[11px] text-ink-500 font-semibold tracking-wider uppercase">
                eSIM team
              </div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 text-sm font-medium">
          <Link
            href="/admin"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-ink-700 hover:bg-ink-50 hover:text-ink-900 transition">
            <LayoutDashboard className="h-4 w-4" />
            Overview
          </Link>
          <Link
            href="/admin/orders"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-ink-700 hover:bg-ink-50 hover:text-ink-900 transition">
            <ListChecks className="h-4 w-4" />
            Orders
          </Link>
          <Link
            href="/admin/payments"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-ink-700 hover:bg-ink-50 hover:text-ink-900 transition">
            <ShieldAlert className="h-4 w-4" />
            Payments to check
            {waiting > 0 ? (
              <span className="ml-auto rounded-full bg-orange-500 px-2 py-0.5 text-[11px] font-bold text-white" aria-label={`${waiting} waiting`}>
                {waiting}
              </span>
            ) : null}
          </Link>
          <Link
            href="/admin/settings"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-ink-700 hover:bg-ink-50 hover:text-ink-900 transition">
            <Calculator className="h-4 w-4" />
            Pricing
          </Link>
        </nav>

        <div className="px-3 py-4 border-t border-ink-100">
          <form action={logoutAction}>
            <button
              type="submit"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-ink-600 hover:bg-ink-50 hover:text-ink-900 transition">
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b border-ink-100 px-4 py-3 flex items-center justify-between">
        <Link href="/admin" className="flex items-center gap-2 text-sm font-semibold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-on-light.png" alt="Sinai Taxi" width={108} height={16} /> Team
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/admin/payments" className="text-xs font-semibold text-ink-700 hover:text-ink-900">
            Payments{waiting > 0 ? <span className="ml-1 rounded-full bg-orange-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{waiting}</span> : null}
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="text-xs font-semibold text-ink-500 hover:text-ink-900">
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="flex-1 min-w-0 md:py-0 pt-14">
        {children}
      </div>
    </div>
  );
}
