import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

/**
 * Petit Pas header wordmark: hand-lettered Architects Daughter paired with a crisp mini waving Folio mark.
 * The decorative mark is hidden from screen readers so the link's accessible name remains "Petit Pas".
 */
export function BrandMark({ className, compact = false, markOnly = false }: { className?: string; compact?: boolean; /** Only the drawing, for the folded menu. */ markOnly?: boolean }) {
  return (
    <Link
      href="/"
      className={cn(
        'group inline-flex items-center gap-2 whitespace-nowrap text-foreground transition-opacity hover:opacity-95 max-[22rem]:gap-1',
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/folio/pencil/brand-mark.webp"
        alt=""
        aria-hidden="true"
        draggable={false}
        decoding="async"
        className={cn(
          'shrink-0 object-contain drop-shadow-[0_2px_6px_rgba(4,6,22,0.5)] transition-transform duration-150 group-hover:-rotate-6 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none',
          compact ? 'size-7 max-[22rem]:size-5 sm:size-9' : 'size-9',
        )}
      />
      <span className={cn('display', markOnly && 'sr-only', compact ? 'text-xl max-[22rem]:text-[0.9rem] sm:text-[1.6rem]' : 'text-[1.6rem]')}>
        Petit Pas
      </span>
    </Link>
  );
}
