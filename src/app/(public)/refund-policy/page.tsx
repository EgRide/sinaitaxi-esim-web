import { LegalPage, legalMeta } from '@/legal/LegalPage';
import { doc } from '@/legal/refund-policy';

export const metadata = legalMeta(doc);
export default function RefundPage() { return <LegalPage doc={doc} />; }
