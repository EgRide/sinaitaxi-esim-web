import { LegalPage, legalMeta } from '@/legal/LegalPage';
import { doc } from '@/legal/terms';

export const metadata = legalMeta(doc);
export default function TermsPage() { return <LegalPage doc={doc} />; }
