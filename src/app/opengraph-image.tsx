import { count } from '@/site/live';
import { share, size as s } from '@/site/share';

export const dynamic = 'force-dynamic';
export const size = s; export const contentType = 'image/png'; export const alt = 'Sinai Taxi eSIM — Travel data without roaming fees';
export default async function Image() { const n = await count(); return share({ over: 'One QR code. Pay in euros. Land already connected.', title: 'Travel without roaming surprises.', facts: ['Travel data', ...(n > 0 ? [`${n} destinations`] : []), 'Install in about a minute', 'Prices in EUR'], sim: ['eSIM', 'land online'] }); }
