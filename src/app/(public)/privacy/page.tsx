import { LegalPage, legalMeta } from '@/legal/LegalPage';
import { doc } from '@/legal/privacy';

export const metadata = legalMeta(doc);
export default function PrivacyPage() { return <LegalPage doc={doc} />; }
