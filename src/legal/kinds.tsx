import type { ReactElement, ReactNode } from 'react';
export interface Legal { path: string; eye: string; title: string; sub: string; effective: string; description: string; toc: Array<{ id: string; title: string }>; body: ReactElement }
export const Section = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => <section id={id}><h2>{title}</h2>{children}</section>;
