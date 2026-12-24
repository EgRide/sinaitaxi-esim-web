import { notFound } from 'next/navigation';
import { fmtPrice } from '@/lib/price';
import { lowest, plansFor } from '@/site/plans';
import { share, size as s } from '@/site/share';
import { countryName } from '@/site/words';

export const size = s; export const contentType = 'image/png'; export const alt = 'Travel eSIM for this destination';
export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  const code = (await params).code.toUpperCase(); const l = await plansFor(code); if (l === null) notFound(); const low = l ? lowest(l) : null;
  return share({ over: 'Travel eSIM for', title: countryName(code), facts: [...(low === null ? [] : [`From ${fmtPrice(low, l![0]!.currency)}`]), ...(l ? [`${l.length} ${l.length === 1 ? 'plan' : 'plans'}`] : []), 'Pay in EUR', 'Instant activation'], sim: [code, 'eSIM'] });
}
