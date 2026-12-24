import type { ComponentProps } from 'react';
import type { Nav } from '@/components/journey/use-journey';
import type { StepFrame } from '@/components/shell/step-frame';
import type { Lang, Market } from '@/content/types';
import type { Entry } from '@/lib/journey/engine';
import type { CvState } from '@/store/schema';

/** Frame props every step passes on unchanged. */
export type FrameBase = Pick<ComponentProps<typeof StepFrame>, 'stepKey' | 'top' | 'place' | 'panel' | 'corner' | 'left' | 'onBack' | 'onSkip' | 'folds' | 'bird'>;

export type StepProps = {
  entry: Entry;
  state: CvState;
  nav: Nav;
  frame: FrameBase;
  /** App language (screens) and CV language and market (CV lines). */
  ui: Lang;
  cv: Lang;
  market: Market;
};

/** The message key of a step's question: S2.5 → questions.S2_5. */
export const questionKey = (stepId: string) => `questions.${stepId.replace('.', '_')}` as `questions.${string}`;
