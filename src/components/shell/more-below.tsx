'use client';

import { ArrowDown } from 'lucide-react';
import { useReducedMotionConfig } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

/** Less than this is only air at the end of the page, not an answer. */
const ENOUGH = 32;

const hiddenBelow = () => document.documentElement.scrollHeight - window.innerHeight - window.scrollY;

/** A step can mark its answers with data-enough: once they are clear of the bar, what is left below is only a note. */
const answersInView = (bar: Element | null | undefined) => {
  const answers = document.querySelector('[data-enough]');
  if (!answers || !bar) return false;
  // The top of the bar is a see-through fade: its padding still shows what is behind.
  const edge = bar.getBoundingClientRect().top + parseFloat(getComputedStyle(bar).paddingTop);
  return answers.getBoundingClientRect().bottom <= edge;
};

/**
 * "More below" (R-82): floats above the bottom bar while part of a step is hidden under it.
 * A press moves down most of a screen. It goes away at the end, and never moves on its own.
 */
export function MoreBelow() {
  const t = useTranslations('common');
  const reduce = useReducedMotionConfig();
  const ref = useRef<HTMLButtonElement>(null);
  const [more, setMore] = useState(false);

  useEffect(() => {
    const check = () => {
      const next = hiddenBelow() > ENOUGH && !answersInView(ref.current?.parentElement);
      // About to go away: the keyboard moves on to the next button of the bar, not back to the top.
      if (!next && document.activeElement === ref.current) {
        ref.current?.parentElement?.querySelector<HTMLElement>('button:not([data-more])')?.focus({ preventScroll: true });
      }
      setMore(next);
    };
    check();
    const watch = new ResizeObserver(check);
    watch.observe(document.body);
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      watch.disconnect();
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  const go = () => {
    const bar = ref.current?.parentElement?.getBoundingClientRect().top ?? window.innerHeight;
    window.scrollBy({ top: Math.min(bar * 0.7, hiddenBelow()), behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <button
      ref={ref}
      type="button"
      data-more
      onClick={go}
      className={cn(
        'edge flat:hidden absolute right-4 bottom-[calc(100%-0.75rem)] inline-flex min-h-12 items-center gap-2 rounded-pill bg-secondary px-5 text-sm sm:right-auto sm:bottom-[calc(100%-0.25rem)] sm:left-1/2 sm:-translate-x-1/2 font-bold whitespace-nowrap text-secondary-foreground shadow-float transition-opacity duration-150 hover:bg-fog',
        !more && 'invisible opacity-0',
      )}
    >
      {t('more_below')}
      <ArrowDown aria-hidden="true" className="size-4" strokeWidth={3} />
    </button>
  );
}
