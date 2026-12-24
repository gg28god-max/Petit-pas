'use client';

import { Check } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { Chip } from '@/components/ui/chip';
import { cn } from '@/lib/utils';

/** A big single-choice answer. Picking it answers the question at once (R-01). */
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
        'edge flex min-h-14 w-full items-center gap-3 rounded-control bg-card px-4 py-3 text-left text-lg font-semibold hover:bg-accent',
        icon && 'min-h-[4.5rem]',
        compact && 'min-h-[4.75rem] text-base leading-snug disabled:text-muted-foreground disabled:hover:bg-card',
        selected && 'bg-primary text-primary-foreground hover:bg-blurple-dark',
      )}
    >
      {icon ? <span className="grid w-12 shrink-0 place-items-center">{icon}</span> : null}
      <span className="flex-1">
        {children}
        {hint ? <span className={cn('block text-sm font-normal', selected ? 'text-primary-foreground' : 'text-muted-foreground')}>{hint}</span> : null}
      </span>
      {selected ? <Check aria-hidden="true" className="size-6 shrink-0" strokeWidth={3} /> : null}
    </button>
  );
}

export function ChoiceList({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-3">
      {children}
    </div>
  );
}

/** Toggle chips for "pick any" questions. */
export function ChipGroup<T extends string>({
  items,
  selected,
  onToggle,
  label,
  max,
  full: isFull,
}: {
  items: Array<{ id: T; label: string }>;
  selected: readonly T[];
  onToggle: (id: T) => void;
  label?: string;
  max?: number;
  /** No more can be picked, when the limit is counted across several groups. */
  full?: boolean;
}) {
  const full = isFull || (max !== undefined && selected.length >= max);
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {items.map((item) => {
        const on = selected.includes(item.id);
        return (
          <Chip key={item.id} selected={on} disabled={!on && full} onSelectedChange={() => onToggle(item.id)}>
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
}: {
  label: string;
  /** When the question right above already says it. The name stays for screen readers. */
  hideLabel?: boolean;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  help?: ReactNode;
  type?: 'text' | 'email' | 'tel';
  autoComplete?: string;
  inputMode?: 'text' | 'email' | 'tel';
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
