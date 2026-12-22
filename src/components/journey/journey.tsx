'use client';

import { FileText } from 'lucide-react';
import { useLocale } from 'next-intl';
import { type ComponentType, useEffect } from 'react';
import { CvPreview } from '@/components/cv/cv-preview';
import { loadPdf } from '@/components/cv/download-panel';
import { ContactStep, CvLangStep, MarketStep } from '@/components/steps/about-you';
import { FlipStep, LevelUpStep, SortStep } from '@/components/steps/discover';
import { AnotherStep, KindStep, PlaceDatesStep, RoleStep, WorldStep } from '@/components/steps/experience';
import { ChecklistStep, DownloadStep } from '@/components/steps/finish';
import { Intro1Step, Intro2Step, IntroReviewStep } from '@/components/steps/intro';
import { CertificatesStep, EduAnotherStep, EduLevelStep, EduSchoolStep, EduStatusStep, LanguageLadderStep, LanguagesStep } from '@/components/steps/learned';
import { LessonStep } from '@/components/steps/lesson-player';
import { ScenarioStep, SkillListStep, ToolGridStep, ToolLadderStep } from '@/components/steps/strengths';
import type { FrameBase, StepProps } from '@/components/steps/types';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import type { Lang } from '@/content/types';
import { useMarketT } from '@/i18n/use-market-t';
import { openStage, returnToCursor } from '@/lib/journey/actions';
import { back, current, remaining, stageDone } from '@/lib/journey/engine';
import type { StepKind } from '@/lib/journey/steps';
import { savedPart, useStore } from '@/store/store';
import { useUi } from '@/store/ui-store';
import { GameLayer } from './game-layer';
import { PathMap } from './path-map';
import { STEP_CHANGE, useCvState, useNav } from './use-journey';

const BODY: Record<StepKind, ComponentType<StepProps>> = {
  market: MarketStep,
  cvLang: CvLangStep,
  lesson: LessonStep,
  name: ContactStep,
  city: ContactStep,
  phone: ContactStep,
  email: ContactStep,
  kind: KindStep,
  world: WorldStep,
  role: RoleStep,
  placeDates: PlaceDatesStep,
  sort: SortStep,
  levelUp: LevelUpStep,
  flip: FlipStep,
  another: AnotherStep,
  scenario: ScenarioStep,
  toolGrid: ToolGridStep,
  toolLadder: ToolLadderStep,
  skillList: SkillListStep,
  eduLevel: EduLevelStep,
  eduSchool: EduSchoolStep,
  eduStatus: EduStatusStep,
  eduAnother: EduAnotherStep,
  languages: LanguagesStep,
  languageLadder: LanguageLadderStep,
  certificates: CertificatesStep,
  intro1: Intro1Step,
  intro2: Intro2Step,
  introReview: IntroReviewStep,
  checklist: ChecklistStep,
  download: DownloadStep,
};

/**
 * Keeps the address in step with the journey (SDD section 4): each step adds #<stepId>, and the browser's
 * Back button goes to the previous step, the same as the in-app Back.
 */
function useAddressSync(stepId: string, onBrowserBack: () => void) {
  useEffect(() => {
    const onStep = (e: Event) => {
      const push = (e as CustomEvent<{ push: boolean }>).detail?.push;
      // The store is already saved, so the new step can be read straight away.
      const hash = `#${current(savedPart(useStore.getState())).def.id}`;
      if (window.location.hash === hash) return;
      if (push) window.history.pushState(null, '', hash);
      else window.history.replaceState(null, '', hash);
    };
    window.addEventListener(STEP_CHANGE, onStep);
    return () => window.removeEventListener(STEP_CHANGE, onStep);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.step = stepId;
    if (window.location.hash !== `#${stepId}`) window.history.replaceState(null, '', `#${stepId}`);
  }, [stepId]);

  useEffect(() => {
    const onPop = () => {
      if (window.location.hash !== `#${document.documentElement.dataset.step}`) onBrowserBack();
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [onBrowserBack]);
}

export function Journey() {
  const t = useMarketT();
  const ui = useLocale() as Lang;
  const state = useCvState();
  const nav = useNav();
  const cvOpen = useUi((s) => s.cvOpen);
  const setCvOpen = useUi((s) => s.setCvOpen);
  const entry = current(state);
  const { stage } = entry.def;

  useAddressSync(entry.def.id, nav.back);

  // Stage 7: load the PDF code quietly, so Download is quick (SDD 12.1).
  useEffect(() => {
    if (stage === 7) void loadPdf();
  }, [stage]);

  const folds = [1, 2, 3, 4, 5, 6].filter((s) => stageDone(state, s as 1)).length;
  const reached = Math.max(stage, ...[0, 1, 2, 3, 4, 5, 6, 7].filter((s) => stageDone(state, s as 0))) as typeof stage;
  const canBack = back(state) !== null;

  const frame: FrameBase = {
    stepKey: entry.key,
    folds,
    bird: stage === 7,
    left: entry.def.kind === 'lesson' || stageDone(state, stage) ? undefined : remaining(state),
    onBack: canBack ? nav.back : undefined,
    onSkip: nav.skip,
    top: (
      <PathMap
        here={stage}
        reached={reached}
        done={(s) => stageDone(state, s)}
        onOpen={(s) => {
          nav.apply((d) => {
            if (d.progress.returnTo && s === current({ ...d, progress: { ...d.progress, cursor: d.progress.returnTo } }).def.stage) returnToCursor(d);
            else openStage(d, s);
          });
          window.dispatchEvent(new CustomEvent(STEP_CHANGE, { detail: { push: true } }));
        }}
        extra={
          // Phones: "Your CV" opens a sheet (PRD 5.1). Wide screens show the CV beside the path.
          <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setCvOpen(true)}>
            <FileText aria-hidden="true" />
            {t('common.your_cv')}
          </Button>
        }
      />
    ),
  };

  const Body = BODY[entry.def.kind];
  const props: StepProps = { entry, state, nav, frame, ui, cv: state.settings.cvLocale, market: state.settings.market };

  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-6 lg:px-4">
      <main id="main" className={`stage-${stage} mx-auto w-full max-w-2xl min-w-0`}>
        {/* Key by step, so each step starts with fresh local state. */}
        <Body key={entry.key} {...props} />
      </main>

      {/* Wide screens: the CV sits beside the path. */}
      <aside aria-label={t('common.your_cv')} tabIndex={0} className="sticky top-[76px] hidden max-h-[calc(100dvh-92px)] self-start overflow-y-auto py-4 lg:block">
        <CvPreview state={state} compact />
      </aside>

      <Sheet open={cvOpen} onOpenChange={setCvOpen}>
        <SheetContent side="bottom" closeLabel={t('app.close')} className="max-h-[85dvh] overflow-y-auto border-t-2 p-4">
          <SheetHeader className="p-0 pb-3">
            <SheetTitle className="font-heading text-xl">{t('common.your_cv')}</SheetTitle>
          </SheetHeader>
          <CvPreview state={state} compact />
        </SheetContent>
      </Sheet>

      <GameLayer />
    </div>
  );
}
