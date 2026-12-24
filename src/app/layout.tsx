import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { settings } from '@/site/settings';

/* ⚠️ No style sheet here: the website (site.css) and the dashboard (admin.css) each bring their own in their layout. */
// Fonts are served by this site. No request goes to a font company.
const inter = localFont({ variable: '--f-inter', display: 'swap', src: [{ path: '../fonts/inter-latin-wght-normal.woff2', weight: '400 700', style: 'normal' }] });
const fraunces = localFont({ variable: '--f-fraunces', display: 'swap', src: [{ path: '../fonts/fraunces-latin-opsz-normal.woff2', weight: '800', style: 'normal' }, { path: '../fonts/fraunces-latin-opsz-italic.woff2', weight: '800', style: 'italic' }], declarations: [{ prop: 'font-optical-sizing', value: 'auto' }] as never });
const mono = localFont({ variable: '--f-mono', display: 'swap', preload: false, src: '../fonts/jetbrains-mono-latin-700-normal.woff2', weight: '700' });

const TITLE = 'Sinai Taxi eSIM — Travel data without roaming fees';
const LINE = 'Travel data worldwide. Instant activation, EUR pricing, no roaming fees.';
export const generateMetadata = (): Metadata => ({
  metadataBase: new URL(settings.site),
  title: { default: TITLE, template: '%s · Sinai Taxi eSIM' },
  description: 'Buy an eSIM for any country in 60 seconds. Instant activation, no SIM swap, no roaming charges. Pay in EUR.',
  keywords: ['eSIM', 'travel data', 'travel eSIM', 'roaming alternative', 'global eSIM', 'data plan', 'international roaming', 'eSIM marketplace'],
  authors: [{ name: 'Sinai Taxi', url: 'https://sinaitaxi.com' }],
  category: 'Travel Technology',
  openGraph: { title: TITLE, description: LINE, type: 'website', siteName: 'Sinai Taxi eSIM', locale: 'en_US' },
  twitter: { card: 'summary_large_image', title: TITLE, description: LINE },
  robots: settings.indexing ? { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } } : { index: false, follow: false },
  applicationName: 'Sinai Taxi eSIM',
  formatDetection: { telephone: false },
});
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: [{ media: '(prefers-color-scheme: light)', color: '#f3f6fc' }, { media: '(prefers-color-scheme: dark)', color: '#0b1020' }] };

/* Before the first paint: the look the person chose. Without a choice, the phone's own setting decides (site.css). */
const LOOK = "try{var t=localStorage.getItem('stx-look');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} ${mono.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: LOOK }} /></head>
      <body>{children}</body>
    </html>
  );
}
