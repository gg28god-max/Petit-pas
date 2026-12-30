import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SeeStep } from '@/components/lab/see-step';

// Review links: /en/see?at=S2.4e&job=support opens the app on that step, with a sample CV (&jobs=3 for three jobs, &full=1 for too many picks). It replaces what is saved in the
// browser, so it exists only on Vercel previews and in development, never on the live site.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function SeePage() {
  const allowed = process.env.VERCEL_ENV === 'preview' || process.env.NODE_ENV !== 'production' || process.env.PETIT_PAS_LAB === '1';
  if (!allowed || process.env.VERCEL_ENV === 'production') notFound();
  return <SeeStep />;
}
