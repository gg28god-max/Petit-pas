import { useState } from 'react';
import { landed, type CvWord } from '@/lib/cv/words';

export type Landed = ReturnType<typeof landed>;

/**
 * The words that just landed on the CV (R-109). They stay until the next question is answered, so nobody has to read
 * fast. Opening the app, or changing the language or the country of the CV, is not news.
 */
export function useLanded(words: CvWord[], cv: string, question: string): Landed {
  const now = `${cv} ${JSON.stringify(words)}`;
  const [seen, setSeen] = useState<{ now: string; cv: string; words: CvWord[]; question: string; news: Landed }>({ now, cv, words, question, news: undefined });
  if (seen.now !== now) {
    const next = { now, cv, words, question, news: seen.cv === cv ? landed(seen.words, words) : undefined };
    setSeen(next); // before anything is drawn
    return next.news;
  }
  return seen.question === question ? seen.news : undefined;
}
