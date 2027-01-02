'use client';

import { Check, Pencil } from 'lucide-react';
import { useEffect } from 'react';
import { DownloadPanel, loadPdf } from '@/components/cv/download-panel';
import { STEP_CHANGE } from '@/components/journey/use-journey';
import { SpellingRows, useSpelling } from '@/components/cv/spelling';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { checklist } from '@/content/generated/lists';
import { Link, useRouter } from '@/i18n/navigation';
import { useMarketT } from '@/i18n/use-market-t';
import { toCvView } from '@/lib/cv/view';
import { changeAnswer, openStage } from '@/lib/journey/actions';
import { roleTitle } from '@/lib/cv/role-title';
import { visibleCards } from '@/lib/journey/engine';
import type { Stage } from '@/lib/journey/steps';
import { cvLinks, linksJob, needsPortfolio, onlyLinkedin } from '@/lib/links';
import { chosenSkills } from '@/lib/skills/infer';
import { cn } from '@/lib/utils';
import type { CvState } from '@/store/schema';
import { useUi } from '@/store/ui-store';
import { useSay } from './say';
import type { StepProps } from './types';

/** The first paid job with a start or an end missing. A year is enough, and a job still held needs no end. */
const undatedJob = (state: CvState) => state.experiences.find((e) => e.kind === 'paid' && (!e.start || !(e.end || e.current)));

/** Is each checklist item done? (bible section 15) */
export function checks(state: CvState, pageCount: number | null): Record<string, boolean> {
  const c = state.contact;
  const view = toCvView(state, state.settings.cvLocale, state.settings.market);
  return {
    contact: Boolean(c.name.trim() && c.phone.trim() && c.email.trim()),
    experience: state.experiences.some((e) => visibleCards(e).length >= 2),
    dates: !undatedJob(state),
    links: cvLinks(state).length > 0,
    linkedin: cvLinks(state).some((l) => l.id === 'linkedin'),
    portfolio: cvLinks(state).some((l) => l.id === 'site'),
    skills: chosenSkills(state).length >= 3,
    education: state.education.some((e) => e.levelId),
    pages: pageCount === null || pageCount <= 1,
    language: !view.sections.some((s) => s.entries.some((e) => e.otherLang)),
  };
}

/** S7.1: a friendly checklist. Each item: ✓, or what is missing and one button for it (R-127). */
export function ChecklistStep({ state, nav, frame, ui, market }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const router = useRouter();
  const pageCount = useUi((s) => s.pageCount);
  const spelling = useSpelling(state);
  const undated = undatedJob(state);
  const undatedTitle = undated && roleTitle(undated, ui, market).title;
  const done = { ...checks(state, pageCount), spelling: spelling.slips.length === 0 };

  // Measure the page count quietly, so "It fits on one page" is true to the PDF (R-57).
  useEffect(() => {
    let live = true;
    void loadPdf().then(async ({ makePdf }) => {
      const { pages } = await makePdf(toCvView(state, state.settings.cvLocale, state.settings.market), window.location.origin);
      if (live) useUi.getState().setPageCount(pages);
    });
    return () => {
      live = false;
    };
    // Measure once per visit to this step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Opens one question about a job, then comes back here. */
  const fixStep = (stepId: string, itemId: string | undefined) => {
    if (!itemId) return;
    nav.apply((d) => changeAnswer(d, stepId, itemId));
    window.dispatchEvent(new CustomEvent(STEP_CHANGE, { detail: { push: true } }));
  };

  const fix = (opens: string) => {
    if (opens.startsWith('Step S2.4')) return fixStep('S2.4', undated?.id);
    if (opens.startsWith('Step S2.3c')) return fixStep('S2.3c', state.experiences[linksJob(state)]?.id);
    const stage = opens.match(/Stage (\d)/)?.[1];
    if (stage) {
      nav.apply((d) => openStage(d, Number(stage) as Stage));
      window.dispatchEvent(new CustomEvent(STEP_CHANGE, { detail: { push: true } }));
    } else router.push('/cv');
  };

  return (
    <StepFrame {...frame} question={t('questions.S7_1')} mood="proud" bird onContinue={() => nav.finish()}>
      <ul className="flex flex-col gap-2">
        {checklist.map((item) => {
          const isSpelling = item.id === 'spelling';
          if (isSpelling && !spelling.typed) return null; // nothing typed, nothing to check
          if (item.id === 'dates' && !state.experiences.some((e) => e.kind === 'paid')) return null;
          if (item.id === 'links' && (linksJob(state) === -1 || needsPortfolio(state) || onlyLinkedin(state))) return null;
          if (item.id === 'linkedin' && !onlyLinkedin(state)) return null;
          if (item.id === 'portfolio' && !needsPortfolio(state)) return null;
          const ok = done[item.id as keyof typeof done];
          return (
            <li
              key={item.id}
              id={isSpelling ? 'spelling' : undefined}
              data-spell-home={isSpelling || undefined}
              tabIndex={isSpelling ? -1 : undefined}
              className={cn('flex flex-col gap-2 rounded-card bg-card p-3 shadow-raise', !isSpelling && 'sm:flex-row sm:items-center')}
            >
              <span className="flex flex-1 items-center gap-2 font-semibold">
                {ok ? (
                  <Check aria-hidden="true" className="size-5 shrink-0 text-mint" strokeWidth={3} />
                ) : (
                  <span aria-hidden="true" className="size-5 shrink-0 rounded-full border-2 border-dashed border-line" />
                )}
                {/* "No mistakes" above a list of mistakes would confuse. */}
                <span className="min-w-0">
                  {isSpelling && !ok ? t('journey.spell_title') : say(ok ? item.text : (item.todo ?? item.text))}
                  {item.id === 'dates' && !ok && undatedTitle ? <span className="block text-sm font-normal text-muted-foreground">{undatedTitle}</span> : null}
                </span>
              </span>
              {isSpelling ? <SpellingRows slips={spelling.slips} /> : null}
              {!ok && item.action ? (
                <Button variant="outline" size="sm" className="self-start sm:self-auto" onClick={() => fix(item.opens)}>
                  {say(item.action)}
                </Button>
              ) : null}
            </li>
          );
        })}
      </ul>
    </StepFrame>
  );
}

/** S7.2: the CV is ready. The first download or copy ends stage 7: milestone 4 and confetti, once. */
export function DownloadStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const first = !state.progress.completed.includes(entry.key);
  return (
    <StepFrame {...frame} question={t('questions.S7_2')} mood="proud" bird achieved onSkip={undefined}>
      <Button asChild variant="outline" size="lg">
        <Link href="/cv">
          <Pencil aria-hidden="true" />
          {t('journey.read_edit')}
        </Link>
      </Button>
      <DownloadPanel state={state} onDone={first ? () => nav.finish() : undefined} />
    </StepFrame>
  );
}
