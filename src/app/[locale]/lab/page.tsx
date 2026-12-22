import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { ColourSwatches } from '@/components/lab/colour-swatches';
import { FolioGallery } from '@/components/lab/folio-gallery';
import { FontCompare } from '@/components/lab/font-compare';
import { IconSheet } from '@/components/lab/icon-sheet';
import { PartsDemo } from '@/components/lab/parts-demo';
import { SoundBoard } from '@/components/lab/sound-board';
import { AppHeader } from '@/components/shell/app-header';

// Developer review page for CP3 (fonts, colours, parts, Folio, sounds). Not part of the product:
// only in development builds, or when PETIT_PAS_LAB=1 is set for a review build.
export const metadata: Metadata = { robots: { index: false, follow: false } };

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function LabPage() {
  if (process.env.NODE_ENV === 'production' && process.env.PETIT_PAS_LAB !== '1') notFound();
  return (
    <>
      <AppHeader />
      <main className="mx-auto flex max-w-6xl flex-col gap-12 p-4 pb-24 sm:p-6">
        <h1 className="text-question font-semibold">Lab · CP3 review</h1>
        <Section title="Fonts (T-05)">
          <FontCompare />
        </Section>
        <Section title="Colours">
          <ColourSwatches />
        </Section>
        <Section title="Parts">
          <PartsDemo />
        </Section>
        <Section title="Folio">
          <FolioGallery />
        </Section>
        <Section title="Icons and flags">
          <IconSheet />
        </Section>
        <Section title="Sounds (turn sound on in the menu first)">
          <SoundBoard />
        </Section>
      </main>
    </>
  );
}
