import { Folio } from '@/components/folio/folio';
import { ClayIcon, type ClayIconName } from '@/components/icons/clay-icon';

// The things a CV is made of, floating around Folio. Decoration only.
const AROUND: Array<{ name: ClayIconName; at: string; delay: string }> = [
  { name: 'briefcase', at: 'top-[4%] left-[12%] size-[17%] -rotate-12', delay: '0s' },
  { name: 'star', at: 'top-[0%] right-[14%] size-[17%] rotate-12', delay: '-1.2s' },
  { name: 'cap', at: 'top-[42%] left-[0%] size-[18%] -rotate-6', delay: '-2.4s' },
  { name: 'chat', at: 'top-[38%] right-[0%] size-[16%] rotate-6', delay: '-0.6s' },
  { name: 'heart', at: 'bottom-[4%] left-[14%] size-[14%] -rotate-12', delay: '-1.8s' },
  { name: 'plane', at: 'right-[11%] bottom-[5%] size-[17%] rotate-6', delay: '-3s' },
];

export function HeroArt({ folds, bird }: { folds: number; bird: boolean }) {
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-square w-[min(17rem,72vw)] sm:w-[24rem] lg:w-[27rem]">
      {AROUND.map(({ name, at, delay }) => (
        <span key={name} className={`absolute ${at}`}>
          <span className="hero-float block size-full" style={{ animationDelay: delay }}>
            <ClayIcon name={name} className="size-full" />
          </span>
        </span>
      ))}
      <Folio mood="hello" folds={folds} bird={bird} size={128} className="absolute inset-[24%] size-[52%]" />
    </div>
  );
}
