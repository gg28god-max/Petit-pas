import { useStore } from '@/store/store';

// A picked answer flies into the part of the CV it belongs to (R-85), so people see where it goes.
// An answer flies only to a place where it then stays: words on the CV (R-109), or, in the live panel of a job, the
// tab, the tasks it leads to and the skills kept for later (R-110).
// Only a copy moves, on top of the page: the answer itself stays, and nothing waits for the flight.

const FLIGHT = 650;
const GLOW = 700;
const EASE = 'cubic-bezier(0.45, 0, 0.25, 1)';

// The lit part of the CV beside the question, folded (R-86) or not, or the tiny CV above it on a phone.
const ON_CV = ['aside [data-land="fresh"]', 'aside [data-land="spot"]', 'aside [data-here="true"], [data-cv-mini], [data-panel-mini]'];
const PLACES = {
  cv: ON_CV,
  tab: ['[data-land="tab"]'],
  leads: ['[data-land="leads"]'],
  skills: ['[data-land="skills"]'],
  /** Skills ticked for the CV: their list in the panel, or the lit part. */
  ticks: ['[data-land="skills"]', ...ON_CV],
};
export type Place = keyof typeof PLACES;

/** Where it lands, only when that can be seen. */
function landing(place: Place): HTMLElement | null {
  const bar = document.querySelector('header')?.getBoundingClientRect();
  const top = bar && bar.width > window.innerWidth / 2 ? bar.bottom : 0; // hidden behind the top bar of a phone is not seen
  for (const where of PLACES[place]) {
    for (const el of document.querySelectorAll<HTMLElement>(where)) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.bottom > top && r.top < window.innerHeight) return el;
    }
  }
  return null;
}

/** The part lights up once. Colour only, so it is also what people see with reduced motion. */
function glow(el: HTMLElement) {
  // One keyframe: it fades back to the part's own colour, whatever that is.
  const light = 'color-mix(in srgb, var(--color-blurple) 45%, white)';
  el.animate([{ backgroundColor: light, offset: 0 }], { duration: GLOW, easing: 'ease-out' });
}

/** Sends a copy of `from` into the CV. Call it before the answer is saved. Returns true when the copy flies. */
export function flyToCv(from: Element | null, place: Place = 'cv'): boolean {
  const { calmMode, motion } = useStore.getState().settings;
  if (calmMode || !(from instanceof HTMLElement) || typeof from.animate !== 'function' || !landing(place)) return false;
  const reduce = motion === 'reduced' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const box = from.getBoundingClientRect();
  const copy = reduce ? null : (from.cloneNode(true) as HTMLElement);
  if (copy) {
    copy.dataset.flying = '';
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    copy.classList.replace('bg-card', 'bg-primary');
    Object.assign(copy.style, {
      position: 'fixed',
      inset: 'auto',
      left: `${box.left}px`,
      top: `${box.top}px`,
      width: `${box.width}px`,
      height: `${box.height}px`,
      margin: '0',
      transform: 'none',
      transition: 'none',
      pointerEvents: 'none',
      zIndex: '60',
    });
    document.body.append(copy);
  }

  // The answer may light another part ("Volunteering"), so look for the landing place once the page has changed.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const to = landing(place);
      if (!to || !copy) {
        copy?.remove();
        if (to) glow(to);
        return;
      }
      const end = to.getBoundingClientRect();
      const x = end.left + end.width / 2 - (box.left + box.width / 2);
      const y = end.top + end.height / 2 - (box.top + box.height / 2);
      // A card becomes the tab, so it lands almost as large as the tab is.
      const room = place === 'tab' ? 0.95 : 0.45;
      const small = Math.min(1, (end.width * room) / box.width, (end.height * Math.max(0.8, room)) / box.height);
      const flight = copy.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: `translate(${x * 0.45}px, ${y * 0.45 - 36}px) scale(${(1 + small) / 2})`, opacity: 1, offset: 0.5 },
          { transform: `translate(${x}px, ${y}px) scale(${small})`, opacity: 0.9, offset: 0.92 },
          { transform: `translate(${x}px, ${y}px) scale(${small * 0.9})`, opacity: 0 },
        ],
        { duration: FLIGHT, easing: EASE, fill: 'forwards' },
      );
      flight.onfinish = () => {
        copy.remove();
        glow(to);
      };
      flight.oncancel = () => copy.remove();
    }),
  );
  return !reduce;
}
