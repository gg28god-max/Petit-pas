'use client';

import { Check, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { FlipCard } from '@/components/flip/flip-card';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { lessonById } from '@/content/lessons';
import type { LessonItem, T } from '@/content/types';
import { inNorthAmerica } from '@/content/pick';
import { useMarketT } from '@/i18n/use-market-t';
import { useSound } from '@/lib/sound/use-sound';
import { cn } from '@/lib/utils';
import { useStore } from '@/store/store';
import { useSay } from './say';
import type { StepProps } from './types';

type Answer = 'right' | 'wrong' | 'shown' | 'dontKnow' | null;

/** "Not quite" (R-09): the amber panel, never red, with Try again and See answer. Folio stays kind (R-10). */
function NotQuite({ extra, onRetry, onShow }: { extra?: string; onRetry: () => void; onShow: () => void }) {
  const t = useMarketT();
  return (
    <div role="status" className="flex flex-col gap-3 on-light rounded-card bg-amber p-4">
      <p className="font-semibold">{t('folio.not_quite_lessons')}</p>
      {extra ? <p>{extra}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={onRetry}>
          <RotateCcw aria-hidden="true" />
          {t('common.try_again')}
        </Button>
        <Button variant="secondary" onClick={onShow}>
          {t('common.see_answer')}
        </Button>
      </div>
    </div>
  );
}

function Reason({ text, right }: { text: string; right: boolean }) {
  const t = useMarketT();
  return (
    <div role="status" className="on-light rounded-card bg-mint-tint p-4">
      {right ? (
        <p className="flex items-center gap-2 font-bold">
          <Check aria-hidden="true" className="size-5" strokeWidth={3} />
          {t('journey.right')}
        </p>
      ) : null}
      <p className={cn(right && 'mt-1')}>{text}</p>
    </div>
  );
}

const optionClass = (state: 'idle' | 'right' | 'picked') =>
  cn(
    'edge min-h-14 w-full rounded-control bg-card px-4 py-3 text-left text-lg font-semibold hover:bg-accent disabled:opacity-100',
    state === 'right' && 'on-light bg-mint-tint',
    state === 'picked' && 'on-light bg-amber',
  );

/** Shows one lesson item. Calls onDone when the item is answered and its reason was shown. */
function ItemView({ item, answer, setAnswer }: { item: LessonItem; answer: Answer; setAnswer: (a: Answer) => void }) {
  const t = useMarketT();
  const say = useSay();
  const play = useSound();
  const [picked, setPicked] = useState<number | null>(null);
  const [order, setOrder] = useState<number[]>([]);
  const settled = answer === 'right' || answer === 'shown' || answer === 'dontKnow';
  const market = useStore((st) => st.settings.market);

  const choose = (index: number, correct: boolean) => {
    setPicked(index);
    play(correct ? 'did' : 'notQuite');
    setAnswer(correct ? 'right' : 'wrong');
  };
  const retry = () => {
    setPicked(null);
    setOrder([]);
    setAnswer(null);
  };

  if (item.type === 'reveal') {
    return (
      <div className="flex flex-col gap-3">
        <FlipCard
          flipped={settled}
          onFlip={() => setAnswer('right')}
          front={<p className="text-center text-xl font-semibold text-balance">{say(item.front)}</p>}
          back={<p className="text-center text-xl font-semibold text-balance">{say(item.back)}</p>}
        />
        {!settled ? <p className="text-center text-sm text-muted-foreground">{t('journey.tap_reveal')}</p> : null}
      </div>
    );
  }

  // The reason shown after a choice: France and "somewhere else" may have their own (L2).
  const reasonFor = (it: { reason: T; reasonElsewhere?: T }) => (
    <Reason text={say(it.reasonElsewhere && !inNorthAmerica(market) ? it.reasonElsewhere : it.reason)} right={answer === 'right'} />
  );

  if (item.type === 'sort2' || item.type === 'trueFalse') {
    const buttons: [T, T] = item.type === 'sort2' ? item.buttons : [{ en: t('journey.true'), fr: t('journey.true') }, { en: t('journey.false'), fr: t('journey.false') }];
    const right = item.type === 'sort2' ? item.answer : item.answer ? 0 : 1;
    return (
      <div className="flex flex-col gap-4">
        <p className="rounded-card bg-card p-5 text-center text-xl font-semibold shadow-lift">{say(item.text)}</p>
        <div className="grid grid-cols-2 gap-3">
          {buttons.map((b, i) => (
            <button
              key={i}
              type="button"
              disabled={answer !== null}
              aria-pressed={picked === i}
              onClick={() => choose(i, i === right)}
              className={optionClass(settled && i === right ? 'right' : picked === i && answer === 'wrong' ? 'picked' : 'idle')}
            >
              <span className="block text-center">{item.type === 'sort2' ? say(b) : b.en}</span>
            </button>
          ))}
        </div>
        {answer === 'wrong' ? <NotQuite onRetry={retry} onShow={() => setAnswer('shown')} /> : null}
        {settled ? reasonFor(item) : null}
      </div>
    );
  }

  if (item.type === 'ab') {
    const right = item.answer === 'a' ? 0 : 1;
    const letter = item.answer === 'a' ? 'A' : 'B';
    return (
      <div className="flex flex-col gap-3">
        {[item.a, item.b].map((text, i) => (
          <button
            key={i}
            type="button"
            disabled={answer !== null}
            aria-pressed={picked === i}
            onClick={() => choose(i, i === right)}
            className={optionClass(settled && i === right ? 'right' : picked === i && answer === 'wrong' ? 'picked' : 'idle')}
          >
            <span className="mr-2 font-heading text-violet">{i === 0 ? 'A' : 'B'}</span>
            {say(text)}
          </button>
        ))}
        {answer === 'wrong' ? (
          <NotQuite extra={item.notQuite ? say(item.notQuite).replace('{answer}', letter) : undefined} onRetry={retry} onShow={() => setAnswer('shown')} />
        ) : null}
        {settled ? reasonFor(item) : null}
      </div>
    );
  }

  if (item.type === 'fillGap') {
    const chosen = picked !== null ? say(item.chips[picked]!) : '____';
    return (
      <div className="flex flex-col gap-4">
        <p className="rounded-card bg-card p-5 text-center text-xl font-semibold shadow-lift">
          {say(item.before)} <span className="rounded-control border-b-4 border-violet px-1">{answer === 'shown' ? say(item.chips[item.answer]!) : chosen}</span>
          {item.after ? ` ${say(item.after)}` : ''}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {item.chips.map((chip, i) => (
            <Button key={i} variant="outline" size="lg" disabled={answer !== null} onClick={() => choose(i, i === item.answer)}>
              {say(chip)}
            </Button>
          ))}
          <Button variant="ghost" size="lg" disabled={answer !== null} onClick={() => setAnswer('dontKnow')}>
            {t('common.dont_know')}
          </Button>
        </div>
        {answer === 'wrong' ? <NotQuite onRetry={retry} onShow={() => setAnswer('shown')} /> : null}
        {answer === 'dontKnow' ? <Reason text={say(item.dontKnow)} right={false} /> : null}
        {answer === 'right' || answer === 'shown' ? reasonFor(item) : null}
      </div>
    );
  }

  if (item.type === 'spot') {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-center text-sm text-muted-foreground">{t('journey.tap_problem')}</p>
        <SpotPicture
          picture={item.picture}
          areas={item.areas.map((a) => say(a))}
          picked={picked}
          right={settled ? item.answer : null}
          disabled={answer !== null}
          onPick={(i) => choose(i, i === item.answer)}
        />
        {answer === 'wrong' ? <NotQuite onRetry={retry} onShow={() => setAnswer('shown')} /> : null}
        {settled ? reasonFor(item) : null}
      </div>
    );
  }

  // order: the parts are shown in a fixed shuffle; the user taps them in order.
  const shuffled = item.parts.map((_, i) => i).sort((a, b) => ((a * 7 + 3) % item.parts.length) - ((b * 7 + 3) % item.parts.length));
  const tap = (i: number) => {
    if (order.includes(i) || answer !== null) return;
    const next = [...order, i];
    setOrder(next);
    play('tap');
    if (next.length === item.parts.length) {
      const correct = next.every((v, k) => v === k);
      play(correct ? 'did' : 'notQuite');
      setAnswer(correct ? 'right' : 'wrong');
    }
  };
  const shown = answer === 'shown' ? item.parts.map((_, i) => i) : order;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-center text-sm text-muted-foreground">{t('journey.tap_order')}</p>
      {shuffled.map((i) => {
        const pos = shown.indexOf(i);
        return (
          <button key={i} type="button" onClick={() => tap(i)} disabled={answer !== null || pos !== -1} className={optionClass(pos !== -1 ? (settled ? 'right' : 'picked') : 'idle')}>
            <span className="mr-3 inline-grid size-8 place-items-center rounded-full bg-card font-heading" aria-hidden={pos === -1}>
              {pos === -1 ? '' : pos + 1}
            </span>
            {say(item.parts[i]!)}
          </button>
        );
      })}
      {answer === null && order.length > 0 ? (
        <Button variant="ghost" className="self-center" onClick={retry}>
          {t('journey.start_over')}
        </Button>
      ) : null}
      {answer === 'wrong' ? <NotQuite onRetry={retry} onShow={() => setAnswer('shown')} /> : null}
      {settled ? reasonFor(item) : null}
    </div>
  );
}

/** Small CV drawings with 3 tappable areas (L7). Each area is a real button with a name. */
function SpotPicture({
  picture,
  areas,
  picked,
  right,
  disabled,
  onPick,
}: {
  picture: 'columns' | 'header' | 'stars';
  areas: string[];
  picked: number | null;
  right: number | null;
  disabled: boolean;
  onPick: (i: number) => void;
}) {
  const area = (i: number, className: string, body: React.ReactNode) => (
    <button
      type="button"
      aria-label={areas[i]}
      aria-pressed={picked === i}
      disabled={disabled}
      onClick={() => onPick(i)}
      className={cn(
        'rounded-md border-2 border-dashed border-line p-2 text-left hover:border-violet disabled:opacity-100',
        right === i && 'on-light bg-mint-tint',
        picked === i && right !== i && 'on-light bg-amber',
        className,
      )}
    >
      {body}
    </button>
  );
  const bars = (n: number, w = 'w-full') => (
    <span aria-hidden="true" className="flex flex-col gap-1.5">
      {Array.from({ length: n }, (_, k) => (
        <span key={k} className={cn('h-2 rounded bg-line/50', k === n - 1 ? 'w-2/3' : w)} />
      ))}
    </span>
  );
  return (
    <div className="on-light mx-auto flex aspect-[3/4] w-full max-w-64 flex-col gap-2 rounded-card bg-card p-3">
      {picture === 'columns' ? (
        <>
          {area(0, 'h-12', <span aria-hidden="true" className="block h-3 w-1/2 rounded bg-ink" />)}
          <div className="flex flex-1 gap-2">
            {area(1, 'w-1/3', bars(6))}
            {area(2, 'flex-1', bars(9))}
          </div>
        </>
      ) : picture === 'header' ? (
        <>
          {area(0, 'h-14 bg-sky-tint', <span aria-hidden="true" className="block h-3 w-1/2 rounded bg-ink" />)}
          {area(1, 'flex-1', bars(7))}
          {area(2, 'h-20', bars(3))}
        </>
      ) : (
        <>
          {area(0, 'h-12', <span aria-hidden="true" className="block h-3 w-2/3 rounded bg-ink" />)}
          {area(1, 'h-12', bars(2))}
          {area(
            2,
            'flex-1',
            <span aria-hidden="true" className="flex flex-col gap-2 text-sunny">
              {['★★★★☆', '★★★☆☆', '★★☆☆☆'].map((s) => (
                <span key={s} className="flex items-center gap-2">
                  <span className="h-2 w-1/3 rounded bg-line/50" />
                  <span className="tracking-widest text-ink">{s}</span>
                </span>
              ))}
            </span>,
          )}
        </>
      )}
    </div>
  );
}

/** A lesson (R-15, R-16): up to 3 items, a reason after each choice, then a good example to end on. */
export function LessonStep({ entry, nav, frame }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const tc = useTranslations('common');
  const lesson = lessonById[entry.def.lesson!];
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<Answer>(null);
  const item = lesson.items[index];
  const atOutro = index >= lesson.items.length;
  const settled = answer === 'right' || answer === 'shown' || answer === 'dontKnow';

  const nextItem = () => {
    setIndex(index + 1);
    setAnswer(null);
  };

  return (
    <StepFrame
      {...frame}
      stepKey={`${frame.stepKey}:${index}`}
      question={atOutro ? say(lesson.outro) : say(lesson.title)}
      hint={atOutro ? undefined : `${t('journey.lesson')} · ${index + 1} / ${lesson.items.length}`}
      mood={atOutro ? 'happy' : 'thinking'}
      achieved={atOutro}
      onSkip={undefined}
      ways={
        atOutro ? undefined : (
          <Button variant="ghost" size="sm" onClick={() => nav.finish()}>
            {tc('know_this')}
          </Button>
        )
      }
      onContinue={atOutro ? () => nav.finish() : settled ? nextItem : undefined}
      continueLabel={atOutro ? tc('continue') : t('journey.next_card')}
    >
      {item && !atOutro ? <ItemView key={index} item={item} answer={answer} setAnswer={setAnswer} /> : null}
    </StepFrame>
  );
}
