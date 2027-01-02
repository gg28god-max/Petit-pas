'use client';

import { PanelRightClose, PanelRightOpen } from 'lucide-react';
import { AnimatePresence, useReducedMotionConfig } from 'motion/react';
import { useLocale } from 'next-intl';
import dynamic from 'next/dynamic';
import { type ComponentType, useEffect, useRef, useState } from 'react';
import { CvMap } from '@/components/cv/cv-map';
import { CvRail } from '@/components/cv/cv-rail';
import { JobPanel, PanelSwitch, type PanelView } from '@/components/cv/job-panel';
import { loadPdf } from '@/components/cv/download-panel';
import { ContactStep, CvLangStep, LinksStep, MarketStep } from '@/components/steps/about-you';
import { FoundSkillsStep, LevelUpStep, SortStep } from '@/components/steps/discover';
import { AnotherStep, KindStep, PlaceDatesStep, RoleStep, WorldStep } from '@/components/steps/experience';
import { RoleFocusStep } from '@/components/steps/role-focus';
import { ChecklistStep, DownloadStep } from '@/components/steps/finish';
import { Intro1Step, Intro2Step, IntroReviewStep } from '@/components/steps/intro';
import { CertificatesStep, EduAnotherStep, EduLevelStep, EduSchoolStep, EduStatusStep, LanguageLadderStep, LanguagesStep } from '@/components/steps/learned';
import { KnowledgeStep, PickCanStep, PickStrongStep, PickToolsStep, PickTopicsStep, ToolGridStep } from '@/components/steps/your-skills';
import { ConceptSheetStep } from '@/components/steps/concept-sheet';
import { ScenarioStep, SkillListStep, ToolLadderStep } from '@/components/steps/strengths';
import type { FrameBase, StepProps } from '@/components/steps/types';
import { BestToolsStep, BestTopicsStep } from '@/components/steps/pick-best';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import type { Lang } from '@/content/types';
import { useMarketT } from '@/i18n/use-market-t';
import { jobCard, jobEdits, jobPanel, jobTabs, JOB_STEPS } from '@/lib/cv/job-panel';
import { cvParts, PART_STAGE, partOf, visitPart, type PartId } from '@/lib/cv/parts';
import { experienceEntry, toCvView } from '@/lib/cv/view';
import { cvWords } from '@/lib/cv/words';
import { changeAnswer } from '@/lib/journey/actions';
import { back, current, next as nextStep, stageDone, stagePart, stageReached } from '@/lib/journey/engine';
import { getFolioCoach } from '@/lib/journey/folio-coach';
import { sectionProgress } from '@/lib/journey/section';
import type { StepKind } from '@/lib/journey/steps';
import { STEP_TYPE } from '@/lib/skills/types';
import { savedPart, useStore } from '@/store/store';
import { cn } from '@/lib/utils';
import { useUi } from '@/store/ui-store';
import { SectionParty } from './section-party';
import { SkillTypes } from './skill-types';
import { GameLayer } from './game-layer';
import { CvPlace, SectionBar, SectionTitle, StageBar } from './stage-bar';
import { STEP_CHANGE, useCvState, useNav } from './use-journey';
import { useLanded } from './use-landed';

// Loaded only if a lesson is shown (they are off for now: LESSONS_ON in steps.ts).
const LessonStep = dynamic<StepProps>(() => import('@/components/steps/lesson-player').then((m) => m.LessonStep));

/** On phones, the picks of these questions land above them, so that place stays in sight while the page scrolls (R-110). */
const STICK: ReadonlySet<StepKind> = new Set(['kind', 'world', 'sort']);

const BODY: Record<StepKind, ComponentType<StepProps>> = {
  market: MarketStep,
  cvLang: CvLangStep,
  lesson: LessonStep,
  name: ContactStep,
  city: ContactStep,
  phone: ContactStep,
  email: ContactStep,
  workIntro: ConceptSheetStep,
  skillsIntro: ConceptSheetStep,
  kind: KindStep,
  world: WorldStep,
  role: RoleStep,
  roleFocus: RoleFocusStep,
  links: LinksStep,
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
  flip: FoundSkillsStep,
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

  // One listener for the life of the page. The router redraws the page during this same event: a listener replaced then would never run.
  const goBack = useRef(onBrowserBack);
  useEffect(() => {
    goBack.current = onBrowserBack;
  });
  useEffect(() => {
    const onPop = () => {
      if (window.location.hash !== `#${document.documentElement.dataset.step}`) goBack.current();
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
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
  const view = toCvView(state, state.settings.cvLocale, state.settings.market);
  const parts = cvParts(state, view, entry);
  const cvPart = partOf(state, entry);
  const words = cvWords(state, view);
  const news = useLanded(words, `${state.settings.cvLocale} ${state.settings.market}`, entry.key);
  // The line being built is already large on the page at S2.6.
  const newsHere = news && news.part === cvPart && entry.def.kind !== 'levelUp' ? news.text : undefined;
  // The name of the section, big, above every question (R-84). With several experiences, it also says which one.
  const sectionName = cvPart ? t(`journey.part_${cvPart}`) : t(`journey.stage_${stage}`);
  const exp = state.experiences.length > 1 && cvPart && PART_STAGE[cvPart] === 2 ? state.experiences.find((e) => e.id === entry.itemId) : undefined;
  const which = exp ? experienceEntry(exp, ui, state.settings.market).title : undefined;
  // While a job is asked about, the live panel of that job is open beside its questions (R-110).
  const draft = useUi((s) => s.draft);
  const job = JOB_STEPS.has(entry.def.kind) ? jobPanel(state, entry, state.settings.cvLocale, state.settings.market, draft) : undefined;
  const [panelView, setPanelView] = useState<PanelView>('job');
  // Another job looked at from its tab (R-112). The next answer on the page brings back the job it is about.
  const now = JSON.stringify([entry.key, draft, state.experiences, state.skills]);
  const [look, setLook] = useState<{ id: string; now: string } | null>(null);
  const looked = look?.now === now && look.id !== entry.itemId ? look.id : undefined;
  const { menuFolded } = state.settings;
  const foldKey = job ? 'jobFolded' : 'cvFolded';
  const cvFolded = state.settings[foldKey];
  const setSetting = useStore((s) => s.setSetting);
  const foldLabel = t(cvFolded ? 'app.cv_unfold' : 'app.cv_fold');
  const live = !(useReducedMotionConfig() ?? false) && !state.settings.calmMode;
  const openCv = () => setCvOpen(true);
  const openPart = (id: PartId) => {
    setCvOpen(false);
    nav.go((d) => visitPart(d, id));
  };

  useAddressSync(entry.def.id, nav.back);

  // Stage 7: load the PDF code quietly, so Download is quick (SDD 12.1).
  useEffect(() => {
    if (stage === 7) void loadPdf();
  }, [stage]);

  const folds = [1, 2, 3, 4, 5, 6].filter((s) => stageDone(state, s as 1)).length;
  const reached = stageReached(state);
  const part = stagePart(state);
  const canBack = back(state) !== null;

  // What is left before the next thing, and what it is (R-80). Not on the last check and the download: the end is in sight.
  const progress = sectionProgress(state);
  const left = stage === 7 || entry.def.kind === 'lesson' || state.progress.fix ? undefined : t('journey.steps_left', { n: progress.left });
  const nextName = progress.next && ('stage' in progress.next ? t(`journey.stage_${progress.next.stage}`) : t(`journey.next_${progress.next.chunk}`));
  const next = left && nextName ? t('journey.next_up', { name: nextName }) : undefined;
  const leftText = [left, next].filter(Boolean).join(' · ') || undefined;

  // `inside` is how far the person is within a step that asks one thing several times.
  const topAt = (inside: number) => ({
    top: (
      <>
        <StageBar here={stage} done={(s) => stageDone(state, s)} reached={reached} part={part} onOpen={openCv} />
        <SectionTitle name={sectionName} left={left} />
      </>
    ),
    place: (
      <>
        <CvPlace name={sectionName} which={which} onCv={Boolean(cvPart)} parts={parts} news={newsHere} lang={view.langTag} tab={job?.tab} onOpen={openCv} />
        <SectionBar label={sectionName} progress={sectionProgress(state, inside)} inside={inside} which={which} left={left} next={next} />
      </>
    ),
  });

  // A finished section: Folio's party takes the place of the question for a moment (R-97). Not in calm mode (R-47).
  const party = useUi((s) => s.party);
  const partyName = party ? (party.stage === 7 ? t('questions.S7_2') : t(`journey.stage_${party.stage}` as 'journey.stage_1')) : undefined;
  const cheer = useUi((s) => s.cheerAt) === entry.key;
  useEffect(() => {
    // Ready before the first party, so Folio never arrives late.
    new Image().src = '/folio/pencil/victory-jump.webp';
  }, []);

  // A new step takes the focus: its text field where there is a keyboard, so people can type at once, or else its question.
  const lastKey = useRef(entry.key);
  useEffect(() => {
    if (lastKey.current === entry.key) return;
    lastKey.current = entry.key;
    // From the top, so the small CV on a phone shows what the last answer wrote there (R-109).
    window.scrollTo({ top: 0, behavior: 'instant' });
    const field = window.matchMedia('(hover: hover) and (pointer: fine)').matches ? document.querySelector<HTMLElement>('#step [data-type-here]') : null;
    (field ?? document.querySelector<HTMLElement>('#step h1'))?.focus();
  }, [entry.key]);

  const leaving = useUi((s) => s.leaving);
  useEffect(() => () => useUi.getState().setLeaving(false), []);

  const skillType = STEP_TYPE[entry.def.kind];
  const nextAfter = nextStep(state);
  const frame: FrameBase = {
    stepKey: entry.key,
    folds,
    cheer,
    bird: stage === 7,
    left: leftText,
    about: skillType ? { name: t(`journey.type_${skillType}`), means: t(`journey.type_${skillType}_is`), sign: <SkillTypes here={skillType} /> } : undefined,
    onBack: canBack ? nav.back : undefined,
    onSkip: nav.skip,
    noteBeside: Boolean(job) && !cvFolded && panelView === 'job',
    stick: STICK.has(entry.def.kind),
    continueLabel: state.progress.fix && entry.def.kind !== 'kind' && entry.def.kind !== 'role' && nextAfter.returned ? t('journey.save_return') : undefined,
    coach: getFolioCoach(entry.def.kind, state, ui, state.settings.market),
    ...topAt(0),
  };

  if (leaving) return <main id="main" className="min-h-dvh" />;

  const Body = BODY[entry.def.kind];
  const props: StepProps = { entry, state, nav, frame, topAt, ui, cv: state.settings.cvLocale, market: state.settings.market };

  const jobView = job ? (
    <JobPanel
      panel={looked ? jobCard(state, looked, state.settings.cvLocale, state.settings.market) : job}
      // The job asked about shows a pick at once, before it is saved.
      step={looked ?? entry.key}
      tabs={state.experiences.length > 1 && !job.skillsOnly ? jobTabs(state, state.settings.cvLocale, state.settings.market).map((x) => (x.id === entry.itemId ? { ...x, tab: job.tab } : x)) : []}
      here={entry.itemId}
      onShow={(id) => setLook({ id, now })}
      edits={looked ? jobEdits(state, looked) : undefined}
      onEdit={(stepId) => {
        setCvOpen(false);
        const itemId = looked ?? entry.itemId;
        if (itemId) nav.go((d) => changeAnswer(d, stepId, itemId));
      }}
      exp={state.experiences.find((e) => e.id === (looked ?? entry.itemId))}
      fresh={looked ? [] : (news?.keys ?? [])}
      lang={view.langTag}
      live={live}
    />
  ) : null;
  const switcher = job ? <PanelSwitch view={panelView} paid={job.paid} skillsOnly={job.skillsOnly} onView={setPanelView} /> : null;

  return (
    <div
      className={cn(
        'mx-auto grid w-full grid-cols-[minmax(0,1fr)]',
        cvFolded ? 'lg:grid-cols-[minmax(0,1fr)_16rem]' : job ? 'lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_25rem]' : 'lg:gap-10 lg:pr-4 xl:gap-12 xl:pr-6',
        // A folded menu gives its room to the CV, so the page being built is easier to read (R-81).
        !cvFolded &&
          !job &&
          (menuFolded
            ? 'max-w-7xl lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_30rem]'
            : 'max-w-6xl lg:grid-cols-[minmax(0,1fr)_17rem] xl:grid-cols-[minmax(0,1fr)_21rem]'),
      )}
    >
      <main
        id="main"
        className={cn(
          `stage-${stage} relative mx-auto w-full max-w-2xl min-w-0 [&>:not([data-party])]:transition-opacity [&>:not([data-party])]:duration-200`,
          partyName && '[&>:not([data-party])]:opacity-0',
        )}
      >
        {/* Key by step, so each step starts with fresh local state. */}
        <Body key={entry.key} {...props} />
        <AnimatePresence>{partyName ? <SectionParty key="party" name={partyName} /> : null}</AnimatePresence>
      </main>

      <p aria-live="polite" className="sr-only">
        {partyName ? t('journey.section_done', { name: partyName }) : null}
      </p>

      {/* Outside the step, so it stays put: read out only when the part of the CV changes. */}
      <p aria-live="polite" className="sr-only">
        {cvPart ? t('journey.on_cv_part', { part: t(`journey.part_${cvPart}`) }) : null}
      </p>

      {/* The words that just landed on the CV (R-109). */}
      <p aria-live="polite" className="sr-only">
        {news ? t('journey.on_cv_part', { part: news.text }) : null}
      </p>

      {/* On every computer-sized window, the CV map sits beside the question. The gap leaves air around the "You are here" tag. */}
      <aside
        aria-label={t('common.your_cv')}
        className={cn(
          'sticky top-0 hidden flex-col self-start lg:flex',
          // Folded, it is a full-height bar on the right edge, the twin of the left menu (R-86).
          cvFolded ? 'h-dvh gap-3 bg-popover/45 px-2 py-6 short:gap-1 short:py-2' : job ? 'h-dvh gap-4 bg-popover/45 px-3 pt-6 short:gap-1 short:pt-2 xl:px-5' : '-ml-14 max-h-dvh pt-4 short:pt-0',
        )}
      >
        <div className={cn('flex shrink-0 items-center', job && !cvFolded ? 'gap-2' : !cvFolded && 'pl-20.5')}>
          {/* The same button folds the CV and brings it back, so the keyboard stays where it was. */}
          <button
            type="button"
            aria-label={foldLabel}
            title={foldLabel}
            onClick={() => setSetting(foldKey, !cvFolded)}
            className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-control text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground [&_svg]:size-5"
          >
            {cvFolded ? <PanelRightOpen aria-hidden="true" /> : <PanelRightClose aria-hidden="true" />}
          </button>
          {/* Above the page, not on it: a real CV starts with the person's name. It stays put while the page scrolls. */}
          {job && !cvFolded ? (
            switcher
          ) : (
            <p aria-hidden="true" data-cv-label className="-ml-1.5 whitespace-nowrap text-base leading-5 font-bold text-foreground">
              {t('common.your_cv')}
            </p>
          )}
        </div>
        {cvFolded ? (
          <CvRail parts={parts} words={words} news={news} lang={view.langTag} live={live} onOpen={openPart} />
        ) : (
          <div role="region" aria-label={t('common.your_cv')} tabIndex={0} data-map-scroll className={cn('min-h-0 overflow-y-auto rounded-t-card pb-8 [scrollbar-width:none] short:pb-3', job && (panelView === 'job' ? '-mx-3 px-3 pb-12 xl:-mx-5 xl:px-5' : '-mr-3 -ml-2 pr-2 xl:mr-0 xl:ml-0 xl:pr-0'))}>
            {jobView && panelView === 'job' ? jobView : <CvMap state={state} view={view} parts={parts} brief onOpen={openPart} />}
          </div>
        )}
      </aside>

      <Sheet open={cvOpen} onOpenChange={setCvOpen}>
        <SheetContent side="bottom" closeLabel={t('app.close')} className="max-h-[85dvh] border-t-2 p-4">
          <SheetHeader className="p-0 pb-3">
            <SheetTitle className={switcher ? 'sr-only' : 'font-heading text-xl'}>{t('common.your_cv')}</SheetTitle>
            {switcher}
          </SheetHeader>
          {/* Only the CV scrolls, so the close button is always there. */}
          <div role="region" aria-label={t('common.your_cv')} tabIndex={0} data-map-scroll className="min-h-0 overflow-y-auto rounded-card">
            {jobView && panelView === 'job' ? jobView : <CvMap state={state} view={view} parts={parts} onOpen={openPart} />}
          </div>
        </SheetContent>
      </Sheet>

      <GameLayer />
    </div>
  );
}
