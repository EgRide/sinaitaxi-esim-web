// Every address that is not a page. It is here, and not in the root, so that "page not found" keeps the website's header and look.
import { notFound } from 'next/navigation';
export default function Missing() { notFound(); }
