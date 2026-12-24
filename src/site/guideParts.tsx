import { Card, H3, NavyCard, P } from '@/ui/kit';
import { SimChip } from './parts';
export const Callout = ({ t, s }: { t: string; s: string }) => <NavyCard className="!p-32 ph:!p-22"><div className="flex gap-22 ph:flex-col ph:gap-14"><SimChip s={64} /><div className="flex flex-col gap-8"><H3 z={28}>{t}</H3><p className="t-16 leading-[1.6] text-nm">{s}</p></div></div></NavyCard>;
export const QaCard = ({ q, a }: { q: string; a: string }) => <Card className="gap-8"><H3 z={19}>{q}</H3><P>{a}</P></Card>;
