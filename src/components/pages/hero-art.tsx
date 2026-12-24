import { Folio } from '@/components/folio/folio';

export function HeroArt({ folds, bird }: { folds: number; bird: boolean }) {
  return (
    <div aria-hidden="true" className="mx-auto flex items-center justify-center">
      <Folio
        mood="hello"
        folds={folds}
        bird={bird}
        size={128}
        className="size-[min(12.5rem,52vw)] sm:size-[15rem] lg:size-[18.5rem]"
      />
    </div>
  );
}
