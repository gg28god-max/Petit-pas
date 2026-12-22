'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useMemo, useState, useSyncExternalStore } from 'react';
import { type SortDecision, SortDeck } from '@/components/deck/sort-deck';
import { FlipCard } from '@/components/flip/flip-card';
import { StepFrame } from '@/components/shell/step-frame';
import { DEMO_CARDS, DEMO_SKILLS, say } from '@/content/demo-deck';
import { useSound } from '@/lib/sound/use-sound';

// CP3 shell demo: sort a few universal cards, then flip to see the skills. The real journey
// (all stages, saved progress) replaces this in CP4 (T-30 onwards).
const STEPS = ['S2.5', 'S2.7', 'end'] as const;
type StepId = (typeof STEPS)[number];

// Each step is in the address (#S2.5), so the browser's Back button goes to the previous step (SDD section 4).
function subscribeToHash(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener('hashchange', onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener('hashchange', onChange);
  };
}

function useHashStep(): [number, (next: number) => void] {
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash, () => '');
  const index = STEPS.indexOf(hash.slice(1) as StepId);
  const go = (next: number) => {
    const id = STEPS[next];
    if (!id) return;
    window.history.pushState(null, '', `#${id}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };
  return [index === -1 ? 0 : index, go];
}

export function PlayDemo() {
  const t = useTranslations();
  const locale = useLocale();
  const play = useSound();
  const [step, go] = useHashStep();
  const [decisions, setDecisions] = useState<SortDecision[]>([]);
  const [flipped, setFlipped] = useState(false);

  const cards = useMemo(() => DEMO_CARDS.map((card) => ({ id: card.id, text: say(card.prompt, locale) })), [locale]);
  const kept = decisions.filter((d) => d.sort !== 'not');
  const skills = [...new Set(kept.flatMap((d) => DEMO_CARDS.find((c) => c.id === d.id)?.skills ?? []))];
  const progressLabel = `${t('app.your_path')} · ${step + 1} / ${STEPS.length}`;
  const stepId = STEPS[step] ?? 'S2.5';

  if (stepId === 'S2.5') {
    return (
      <StepFrame
        stepKey={stepId}
        question={t('questions.S2_5')}
        mood="thinking"
        progress={decisions.length / cards.length / STEPS.length}
        progressLabel={progressLabel}
        onContinue={() => go(1)}
        continueDisabled={decisions.length < cards.length}
      >
        <SortDeck cards={cards} decisions={decisions} onChange={setDecisions} />
      </StepFrame>
    );
  }

  if (stepId === 'S2.7') {
    return (
      <StepFrame
        stepKey={stepId}
        question={flipped ? t('questions.S2_7') : t('folio.before_the_flip')}
        mood={flipped ? 'proud' : 'thinking'}
        progress={(1 + (flipped ? 1 : 0.5)) / STEPS.length}
        progressLabel={progressLabel}
        onBack={() => window.history.back()}
        onContinue={() => {
          play('sectionDone');
          go(2);
        }}
        continueDisabled={!flipped}
      >
        <FlipCard
          flipped={flipped}
          onFlip={() => setFlipped(true)}
          front={
            <ul className="flex list-disc flex-col gap-2 pl-5 text-lg">
              {kept.length > 0 ? (
                kept.map((d) => {
                  const card = cards.find((c) => c.id === d.id);
                  return <li key={d.id}>{card?.text}</li>;
                })
              ) : (
                <li className="list-none">{t('common.flip_empty')}</li>
              )}
            </ul>
          }
          back={
            skills.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {skills.map((id) => (
                  <li key={id} className="rounded-pill border-2 border-ink bg-white px-4 py-2 font-bold">
                    {DEMO_SKILLS[id] ? say(DEMO_SKILLS[id], locale) : id}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-lg">{t('common.flip_empty')}</p>
            )
          }
        />
      </StepFrame>
    );
  }

  return (
    <StepFrame
      stepKey={stepId}
      question={t('folio.end_of_a_round')}
      mood="happy"
      folds={1}
      progress={1}
      progressLabel={progressLabel}
      onBack={() => window.history.back()}
      onContinue={() => {
        setDecisions([]);
        setFlipped(false);
        go(0);
      }}
      continueLabel={t('common.try_again')}
    >
      <p className="text-center text-sm text-muted-foreground">{t('common.privacy_line')}</p>
    </StepFrame>
  );
}
