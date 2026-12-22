'use client';

import { EraseButton, OpenCopyButton, SaveCopyButton } from '@/components/cv/file-actions';
import { useSay } from '@/components/steps/say';
import { credits } from '@/content/generated/lists';
import { Link } from '@/i18n/navigation';
import { useMarketT } from '@/i18n/use-market-t';

/** Credits (R-75), the privacy promise (R-62) and how saving works (R-63, R-64). */
export function About() {
  const t = useMarketT();
  const say = useSay();
  return (
    <main id="main" className="mx-auto flex max-w-2xl flex-col gap-8 p-4 sm:p-6">
      <h1 className="display text-4xl sm:text-5xl">{t('journey.about')}</h1>
      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-xl font-semibold">{t('journey.privacy')}</h2>
        <p>{t('common.privacy_line')}</p>
        <p>{t('notices.notice_safari')}</p>
        <div className="flex flex-wrap gap-2">
          {/* Long French labels wrap instead of pushing the page sideways on small phones. */}
          <SaveCopyButton className="h-auto min-h-12 max-w-full whitespace-normal" />
          <OpenCopyButton className="h-auto min-h-12 max-w-full whitespace-normal" />
          <EraseButton className="h-auto min-h-12 max-w-full whitespace-normal" />
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-xl font-semibold">{t('journey.credits')}</h2>
        <ul className="flex list-disc flex-col gap-2 pl-5">
          {credits.map((c) => (
            <li key={c.en}>{say(c)}</li>
          ))}
        </ul>
      </section>
      <Link href="/play" className="font-bold underline underline-offset-4 hover:no-underline">
        {t('journey.back_to_path')}
      </Link>
    </main>
  );
}
