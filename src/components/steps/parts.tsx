'use client';

import { Check } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { flyToCv, type Place } from '@/components/cv/fly-to-cv';
import { Chip, StarMark } from '@/components/ui/chip';
import { cn } from '@/lib/utils';

/**
 * Shared spacious 2-column tile card (used for multi-select grids like "What type of work was it?",
 * "What can you do?", and "What do people count on you for?"):
 * framed icon well on the top-left, pinned circular check slot on the top-right (zero text crowding),
 * full-width bold label, and optional dark-blurple skill pill when selected.
 */
export function ChoiceCard({
  selected,
  disabled,
  onClick,
  icon,
  children,
  badge,
  lang,
  small,
  flies,
  className,
}: {
  selected?: boolean;
  disabled?: boolean;
  onClick: () => void;
  icon?: ReactNode;
  children: ReactNode;
  badge?: ReactNode;
  lang?: string;
  /** `tile`: a low tile. `row`: the same, but one row when there is room (needs an @container around it). */
  small?: 'tile' | 'row';
  /** Where a picked card goes in the live panel (R-110). */
  flies?: Place;
  className?: string;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      lang={lang}
      aria-pressed={selected}
      onClick={(e) => {
        if (flies && !selected) flyToCv(e.currentTarget, flies);
        onClick();
      }}
      className={cn(
        'edge group relative flex min-h-[8.25rem] w-full cursor-pointer flex-col justify-start gap-3.5 rounded-card bg-card p-5 text-left transition-[background-color,transform,opacity] duration-150 select-none',
        'hover:bg-accent active:translate-y-px',
        small && 'min-h-0 gap-2 p-3.5 max-[22rem]:p-2.5',
        small === 'row' && '@lg:min-h-20 @lg:flex-row @lg:items-center @lg:gap-4 @lg:px-5',
        selected && 'bg-primary text-primary-foreground hover:bg-blurple-dark',
        disabled && 'cursor-not-allowed opacity-55 hover:bg-card active:translate-y-0',
        className,
      )}
    >
      <span className={cn('flex w-full items-start justify-between gap-3', small === 'row' && '@lg:contents')}>
        {icon ? (
          <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center">
            {icon}
          </span>
        ) : (
          <span />
        )}
        <span
          aria-hidden="true"
          className={cn(
            small === 'row' && '@lg:order-2',
            'grid size-7 shrink-0 place-items-center rounded-full transition-[background-color,border-color,transform] duration-150',
            selected
              ? 'scale-100 bg-white text-blurple-dark shadow-xs'
              : 'border-2 border-white/20 bg-background/25 group-hover:border-white/40',
          )}
        >
          {selected ? <Check className="size-4" strokeWidth={3.5} /> : null}
        </span>
      </span>

      <span className={cn('flex flex-col items-start gap-2', small === 'row' && '@lg:order-1 @lg:flex-1')}>
        <span className={cn('text-base leading-snug font-bold', small && 'max-[22rem]:text-[0.9375rem]')}>{children}</span>
        {badge ? (
          <span
            className={cn(
              'inline-flex items-center rounded-pill px-2.5 py-0.5 text-xs font-semibold',
              selected ? 'bg-blurple-dark/55 text-primary-foreground' : 'bg-background/40 text-muted-foreground',
            )}
          >
            {badge}
          </span>
        ) : null}
      </span>
    </button>
  );
}

/** A spacious single-choice answer card (R-01) matching ChoiceCard's framed icon well and circular check slot. */
export function ChoiceButton({
  selected,
  onClick,
  children,
  hint,
  lang,
  icon,
  compact,
  disabled,
}: {
  selected?: boolean;
  onClick: () => void;
  children: ReactNode;
  hint?: ReactNode;
  lang?: string;
  /** A clay icon or a flag. Decoration only: the words carry the meaning. */
  icon?: ReactNode;
  /** For lists where several can be picked: smaller text, and room for the hint so nothing jumps. */
  compact?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      lang={lang}
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'edge group flex min-h-[4.75rem] w-full cursor-pointer items-center gap-4 rounded-card bg-card px-5 py-4 text-left text-lg font-bold transition-[background-color,transform,opacity] duration-150 select-none',
        'hover:bg-accent active:translate-y-px',
        compact && 'min-h-[5rem] text-base leading-snug',
        selected && 'bg-primary text-primary-foreground hover:bg-blurple-dark',
        disabled && 'cursor-not-allowed opacity-55 hover:bg-card active:translate-y-0',
      )}
    >
      {icon ? (
        <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center">
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1 leading-snug">
        {children}
        {hint ? (
          <span
            className={cn(
              'mt-1 block text-sm font-medium',
              selected ? 'text-primary-foreground/95' : 'text-muted-foreground',
            )}
          >
            {hint}
          </span>
        ) : null}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'grid size-7 shrink-0 place-items-center rounded-full transition-[background-color,border-color,transform] duration-150',
          selected
            ? 'scale-100 bg-white text-blurple-dark shadow-xs'
            : 'border-2 border-white/20 bg-background/25 group-hover:border-white/40',
        )}
      >
        {selected ? <Check className="size-4" strokeWidth={3.5} /> : null}
      </span>
    </button>
  );
}

export function ChoiceList({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-3.5">
      {children}
    </div>
  );
}

/** One quiet line that says what the star on a chip means (R-101). */
export function StarNote({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} data-star-note className="flex items-start gap-2 text-sm text-muted-foreground">
      <StarMark className="mt-0.5" />
      {children}
    </p>
  );
}

/** Toggle chips for "pick any" questions. */
export function ChipGroup<T extends string>({
  items,
  flies,
  selected,
  onToggle,
  label,
  max,
  full: isFull,
  starred,
  starNote,
}: {
  items: Array<{ id: T; label: string }>;
  /** Where a picked chip goes in the live panel (R-110). */
  flies?: Place;
  selected: readonly T[];
  onToggle: (id: T) => void;
  label?: string;
  max?: number;
  /** No more can be picked, when the limit is counted across several groups. */
  full?: boolean;
  /** Chips with a small star, and the ID of the line that says what it means. */
  starred?: readonly T[];
  starNote?: string;
}) {
  const full = isFull || (max !== undefined && selected.length >= max);
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {items.map((item) => {
        const on = selected.includes(item.id);
        const star = starred?.includes(item.id);
        return (
          <Chip key={item.id} star={star} aria-describedby={star ? starNote : undefined} selected={on} disabled={!on && full} onClick={(e) => void (flies && !on && flyToCv(e.currentTarget, flies))} onSelectedChange={() => onToggle(item.id)}>
            {item.label}
          </Chip>
        );
      })}
    </div>
  );
}

/** A labelled text box: the label is always visible, the example is a placeholder, help sits under it. */
export function TextField({
  label,
  value,
  onChange,
  placeholder,
  help,
  type = 'text',
  autoComplete,
  inputMode,
  onEnter,
  lang,
  hideLabel,
  typeHere,
}: {
  label: string;
  /** When the question right above already says it. The name stays for screen readers. */
  hideLabel?: boolean;
  /** The step is only this field, so it takes the focus on computers. */
  typeHere?: boolean;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  help?: ReactNode;
  type?: 'text' | 'email' | 'tel';
  autoComplete?: string;
  inputMode?: 'text' | 'email' | 'tel' | 'url' | 'numeric' | 'decimal';
  onEnter?: () => void;
  lang?: string;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'font-semibold'}>
        {label}
      </label>
      <input
        data-type-here={typeHere || undefined}
        id={id}
        type={type}
        lang={lang}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        aria-describedby={help ? `${id}-help` : undefined}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && onEnter) {
            if (e.nativeEvent.isComposing || e.keyCode === 229) return;
            e.preventDefault();
            onEnter();
          }
        }}
        className="field min-h-14 rounded-control px-4 text-lg placeholder:text-muted-foreground"
      />
      {help ? (
        <div id={`${id}-help`} className="text-sm text-muted-foreground">
          {help}
        </div>
      ) : null}
    </div>
  );
}

/** A soft tip in the amber panel (never red, R-09). */
export function Tip({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="on-light rounded-card bg-amber px-4 py-3 font-semibold">
      {children}
    </div>
  );
}
