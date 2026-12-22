import { CLAY_ICONS, ClayIcon } from '@/components/icons/clay-icon';
import { Flag } from '@/components/icons/flag';

/** Every clay icon and flag, big enough to check the drawing. */
export function IconSheet() {
  return (
    <div id="icon-sheet" className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-5">
        {CLAY_ICONS.map((name) => (
          <div key={name} className="flex w-24 flex-col items-center gap-2 text-sm">
            <ClayIcon name={name} className="size-20" />
            {name}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-5">
        {(['ca', 'qc', 'fr', 'uk'] as const).map((name) => (
          <div key={name} className="flex flex-col items-center gap-2 text-sm">
            <Flag name={name} className="h-16" />
            <Flag name={name} />
            {name}
          </div>
        ))}
      </div>
    </div>
  );
}
