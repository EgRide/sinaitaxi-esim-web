// Everything a customer sees. The dashboard has its own group, layout and style sheet.
import { Site } from '@/site/Chrome';
import { count } from '@/site/live';
import { Ld } from '@/site/parts';
import { organization, website } from '@/site/schema';
import '../site.css';

export default async function PublicLayout({ children }: { children: React.ReactNode }) { const n = await count(); return <><Ld data={organization(n)} /><Ld data={website(n)} /><Site>{children}</Site></>; }
