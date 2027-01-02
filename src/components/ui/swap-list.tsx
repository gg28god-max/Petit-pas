'use client';

import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import { Reorder, useDragControls } from 'motion/react';
import { type PointerEvent, type ReactNode, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useMarketT } from '@/i18n/use-market-t';
import { cn } from '@/lib/utils';

/** How long a card stays lit after an arrow, so the eye can follow it. */
const LIT_MS = 700;

/**
 * One card. With a mouse, it can be grabbed anywhere but on its buttons. With a finger, only by its handle, so a swipe
 * on the text still scrolls the page. The arrows do the same for keyboards and screen readers.
 */
function SwapCard({ id, lit, className, onGrab, children }: { id: string; lit: boolean; className?: string; onGrab: (e: PointerEvent<HTMLLIElement>) => void; children: ReactNode }) {
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={id}
      data-line={id}
      layout="position"
      dragListener={false}
      dragControls={controls}
      dragElastic={0.1}
      tabIndex={undefined}
      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
      whileDrag={{ scale: 1.02, boxShadow: '0 14px 28px -8px rgb(0 0 0 / 0.7)' }}
      onPointerDown={(e) => {
        const target = e.target as Element;
        if (e.button !== 0 || target.closest('button, textarea')) return;
        if (e.pointerType !== 'mouse' && !target.closest('[data-grip]')) return;
        onGrab(e);
        controls.start(e);
      }}
      className={cn(
        'relative flex items-center rounded-control py-1 pr-1 transition-colors duration-200 select-none sm:flex pointer-fine:cursor-grab pointer-fine:active:cursor-grabbing',
        className,
        lit && 'z-10! bg-accent',
      )}
    >
      <span data-grip aria-hidden="true" className="grid size-12 shrink-0 cursor-grab touch-none place-items-center self-center text-muted-foreground [-webkit-touch-callout:none] active:cursor-grabbing">
        <GripVertical className="size-5" />
      </span>
      {children}
    </Reorder.Item>
  );
}

/**
 * Cards the person puts in their own order (R-23, R-102): grab one to move it, or use its arrows. The others slide out of
 * the way. When a card is too narrow for its words and its buttons, the buttons go under the words.
 */
export function SwapList({
  ids: saved,
  as = 'ul',
  nameOf,
  onSave,
  words,
  buttons,
  className,
}: {
  ids: string[];
  as?: 'ul' | 'ol';
  /** What the arrows and the spoken message call the card. */
  nameOf: (id: string) => string;
  onSave: (order: string[]) => void;
  /** The words on the card. */
  words: (id: string) => ReactNode;
  /** More buttons, after the arrows. */
  buttons: (id: string) => ReactNode;
  className?: string;
}) {
  const t = useMarketT();
  const list = useRef<HTMLUListElement & HTMLOListElement>(null);
  // While a card is held, the new order is only on screen. It is saved when the card is let go.
  const [held, setHeld] = useState<string[] | null>(null);
  const holding = useRef(false);
  const [lit, setLit] = useState<string | null>(null);
  const [said, setSaid] = useState('');
  const timer = useRef(0);
  const ids = held ?? saved;

  const save = (order: string[], moved: string) => {
    onSave(order);
    setSaid(t('journey.line_moved', { line: nameOf(moved), n: order.indexOf(moved) + 1, max: order.length }));
  };

  /**
   * Follows a held card until it is let go. Its new place comes from where it is dropped, not from the swaps seen on the
   * way: the screen draws those one at a time, so a quick throw would lose some.
   */
  const grab = (id: string, down: PointerEvent<HTMLLIElement>) => {
    const card = down.currentTarget;
    const inCard = down.clientY - card.getBoundingClientRect().top;
    const from = ids;
    holding.current = true;
    const end = (e: globalThis.PointerEvent) => {
      if (e.pointerId !== down.pointerId) return;
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      holding.current = false;
      setHeld(null);
      const ul = list.current;
      if (e.type === 'pointercancel' || !ul) return;
      const others = [...ul.children].filter((el): el is HTMLElement => el instanceof HTMLElement && el !== card);
      const gap = parseFloat(getComputedStyle(ul).rowGap) || 0;
      const top = e.clientY - inCard - ul.getBoundingClientRect().top;
      // The other cards, closed up. The held one goes after each of those whose middle it has passed.
      let place = 0;
      let y = 0;
      for (const el of others) {
        if (top > y + el.offsetHeight / 2) place++;
        y += el.offsetHeight + gap;
      }
      const order = from.filter((x) => x !== id);
      order.splice(place, 0, id);
      if (order.some((x, i) => x !== from[i])) save(order, id);
    };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };

  const move = (id: string, by: -1 | 1) => {
    const order = [...ids];
    const i = order.indexOf(id);
    [order[i], order[i + by]] = [order[i + by]!, order[i]!];
    save(order, id);
    setLit(id);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLit(null), LIT_MS);
    // At either end this arrow turns off: the focus goes to the other one, not back to the top of the page.
    requestAnimationFrame(() => {
      const card = list.current?.querySelector(`[data-line="${id}"]`);
      const now = document.activeElement;
      if (!card?.contains(now) || now?.matches(':disabled')) card?.querySelector<HTMLElement>('[data-move]:not(:disabled)')?.focus({ preventScroll: true });
    });
  };

  return (
    <>
      <Reorder.Group as={as} ref={list} axis="y" values={ids} onReorder={(order) => holding.current && setHeld(order)} className="flex flex-col gap-2">
        {ids.map((id, i) => (
          <SwapCard key={id} id={id} lit={lit === id} className={className} onGrab={(e) => grab(id, e)}>
            <div className="flex min-w-0 flex-1 flex-wrap items-center">
              {words(id)}
              <div className="ml-auto flex shrink-0 gap-1">
                <Button data-move variant="ghost" size="icon" aria-label={`${t('common.move_up')}: ${nameOf(id)}`} disabled={i === 0} onClick={() => move(id, -1)}>
                  <ArrowUp aria-hidden="true" />
                </Button>
                <Button data-move variant="ghost" size="icon" aria-label={`${t('common.move_down')}: ${nameOf(id)}`} disabled={i === ids.length - 1} onClick={() => move(id, 1)}>
                  <ArrowDown aria-hidden="true" />
                </Button>
                {buttons(id)}
              </div>
            </div>
          </SwapCard>
        ))}
      </Reorder.Group>
      <p role="status" className="sr-only">
        {said}
      </p>
    </>
  );
}
