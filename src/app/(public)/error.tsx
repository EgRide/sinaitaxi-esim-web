'use client';
import { useEffect } from 'react';
import { HELP } from '@/site/info';
import { EndCard, Wrap } from '@/site/parts';
import { Btn } from '@/ui/kit';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <Wrap className="py-56"><EndCard icon="wifi-off" tone="warn" title="Something went wrong" reference={error.digest} action={<><Btn icon="refresh-cw" onClick={() => { reset(); window.location.reload(); }}>Try again</Btn><Btn kind="leaf" icon="whatsapp" href={HELP} target="_blank">Chat on WhatsApp</Btn></>}>We couldn’t load this page. Nothing has been charged. Try again, and if it keeps happening our team can help.</EndCard></Wrap>;
}
