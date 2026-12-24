'use client';

import { FileText } from 'lucide-react';
import { useLocale } from 'next-intl';
import dynamic from 'next/dynamic';
import { type ComponentType, useEffect, useId, useState } from 'react';
import { CvPreview } from '@/components/cv/cv-preview';
import { loadPdf } from '@/components/cv/download-panel';
import { ContactStep, CvLangStep, MarketStep } from '@/components/steps/about-you';
import { FlipStep, LevelUpStep, SortStep } from '@/components/steps/discover';
import { AnotherStep, KindStep, PlaceDatesStep, RoleStep, WorldStep } from '@/components/steps/experience';
import { ChecklistStep, DownloadStep } from '@/components/steps/finish';
import { Intro1Step, Intro2Step, IntroReviewStep } from '@/components/steps/intro';
import { CertificatesStep, EduAnotherStep, EduLevelStep, EduSchoolStep, EduStatusStep, LanguageLadderStep, LanguagesStep } from '@/components/steps/learned';
import { KnowledgeStep, PickCanStep, PickStrongStep, PickToolsStep, PickTopicsStep, ToolGridStep } from '@/components/steps/your-skills';
import { ScenarioStep, SkillListStep, ToolLadderStep } from '@/components/steps/strengths';
import type { FrameBase, StepProps } from '@/components/steps/types';
import { BestToolsStep, BestTopicsStep } from '@/components/steps/pick-best';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import type { Lang } from '@/content/types';
import { useMarketT } from '@/i18n/use-market-t';
import { visitStage } from '@/lib/journey/actions';
import { back, current, remaining, stageDone, stagePart, stageReached } from '@/lib/journey/engine';
import type { StepKind } from '@/lib/journey/steps';
import { savedPart, useStore } from '@/store/store';
import { useUi } from '@/store/ui-store';
import { GameLayer } from './game-layer';
import { StageBar, StagePanel, StagePill } from './stage-bar';
import { STEP_CHANGE, useCvState, useNav } from './use-journey';

// Loaded only if a lesson is shown (they are off for now: LESSONS_ON in steps.ts).
const LessonStep = dynamic<StepProps>(() => import('@/components/steps/lesson-player').then((m) => m.LessonStep));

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
  roleAfter: RoleStep,
  placeDates: PlaceDatesStep,
  pickTools: PickToolsStep,
  pickTopics: PickTopicsStep,
  bestTools: BestToolsStep,
  bestTopics: BestTopicsStep,
  pickCan: PickCanStep,
  pickStrong: PickStrongStep,
  sort: SortStep,
  levelUp: LevelUpStep,
  flip: FlipStep,
  another: AnotherStep,
  scenario: ScenarioStep,
  toolGrid: ToolGridStep,
  toolLadder: ToolLadderStep,
  knowledge: KnowledgeStep,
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
  const [openForKey, setOpenForKey] = useState<string | null>(null);
  const stagePanelId = useId();
  const entry = current(state);
  const { stage } = entry.def;
  const stagesOpen = openForKey === entry.key;
  const toggleStages = () => setOpenForKey((k) => (k === entry.key ? null : entry.key));
  const closeStages = () => setOpenForKey(null);

  useAddressSync(entry.def.id, nav.back);

  // Stage 7: load the PDF code quietly, so Download is quick (SDD 12.1).
  useEffect(() => {
    if (stage === 7) void loadPdf();
  }, [stage]);

  const folds = [1, 2, 3, 4, 5, 6].filter((s) => stageDone(state, s as 1)).length;
  const reached = stageReached(state);
  const part = stagePart(state);
  const canBack = back(state) !== null;

  const frame: FrameBase = {
    stepKey: entry.key,
    folds,
    bird: stage === 7,
    left: entry.def.kind === 'lesson' || stageDone(state, stage) ? undefined : remaining(state),
    onBack: canBack ? nav.back : undefined,
    onSkip: nav.skip,
    place: (
      <StagePill
        here={stage}
        open={stagesOpen}
        panelId={stagePanelId}
        onToggle={toggleStages}
      />
    ),
    top: (
      <StageBar
        here={stage}
        done={(s) => stageDone(state, s)}
        reached={reached}
        part={part}
        open={stagesOpen}
        onToggle={toggleStages}
      />
    ),
    panel: (
      <StagePanel
        id={stagePanelId}
        open={stagesOpen}
        onClose={closeStages}
        here={stage}
        done={(s) => stageDone(state, s)}
        reached={reached}
        part={part}
        onSelect={(targetStage) => {
          closeStages();
          nav.apply((d) => visitStage(d, targetStage));
        }}
      />
    ),
    corner: (
      // "Your CV" opens a sheet (PRD 5.1). The widest screens show the CV beside the question instead.
      <Button variant="outline" size="icon" className="xl:hidden" aria-label={t('common.your_cv')} title={t('common.your_cv')} onClick={() => setCvOpen(true)}>
        <FileText aria-hidden="true" />
      </Button>
    ),
  };

  const Body = BODY[entry.def.kind];
  const props: StepProps = { entry, state, nav, frame, ui, cv: state.settings.cvLocale, market: state.settings.market };

  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_21rem] xl:gap-8 xl:pr-8">
      <main id="main" className={`stage-${stage} mx-auto w-full max-w-2xl min-w-0`}>
        {/* Key by step, so each step starts with fresh local state. */}
        <Body key={entry.key} {...props} />
      </main>

      {/* The widest screens: the CV sits beside the question. */}
      <aside aria-label={t('common.your_cv')} tabIndex={0} className="sticky top-0 hidden max-h-dvh self-start overflow-y-auto py-8 xl:block">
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
