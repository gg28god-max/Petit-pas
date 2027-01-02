'use client';

import { ChevronDown, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useNav } from '@/components/journey/use-journey';
import { useRouter } from '@/i18n/navigation';
import { useMarketT } from '@/i18n/use-market-t';
import { addFromCv, changeFromCv, type Question, questionsOf, removeItem, type Section, startOver } from '@/lib/journey/change';
import type { CvState } from '@/store/schema';

const ASK = {
  name: 'journey.ask_name',
  city: 'journey.ask_city',
  phone: 'journey.ask_phone',
  email: 'journey.ask_email',
  links: 'journey.ask_links',
  kind: 'journey.ask_kind',
  title: 'journey.ask_title',
  where: 'journey.panel_where',
  tasks: 'journey.ask_tasks',
  details: 'journey.ask_details',
  tools: 'journey.ask_tools',
  topics: 'journey.ask_topics',
  skills: 'journey.ask_skills',
  diploma: 'journey.ask_diploma',
  school: 'journey.ask_school',
  status: 'journey.ask_status',
  languages: 'journey.ask_languages',
  levels: 'journey.ask_levels',
  certs: 'journey.ask_certs',
  intro_job: 'journey.ask_intro_job',
  intro_example: 'journey.ask_intro_example',
} as const satisfies Record<Question, string>;

/** A change made here opens its question, and the question leads back here. */
function useChange() {
  const nav = useNav();
  const router = useRouter();
  return (change: (d: CvState) => void) => {
    nav.apply(change);
    router.push('/play');
  };
}

type Row = { anchor: string; section: Section; name: string; /** What is on the CV now, on one line. */ now?: string };

/** One section of the CV (R-128): closed, its name and what it says; open, everything that can be done with it. */
export function ChangeRow({ row, state, open, onToggle, children }: { row: Row; state: CvState; open: boolean; onToggle: () => void; children?: ReactNode }) {
  const t = useMarketT();
  const nav = useNav();
  const change = useChange();
  const [asking, setAsking] = useState<'over' | 'delete'>('over');
  const [confirm, setConfirm] = useState(false);
  const ask = (what: 'over' | 'delete') => {
    setAsking(what);
    setConfirm(true);
  };
  const { anchor, section, name } = row;
  const item = 'id' in section ? section : undefined;
  const box = `${anchor}-open`;
  return (
    <section id={anchor} className="scroll-mt-24 rounded-card bg-card shadow-raise">
      <h3>
        <button
          type="button"
          data-change={anchor}
          aria-expanded={open}
          aria-controls={open ? box : undefined}
          onClick={onToggle}
          className="flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-card px-4 py-3 text-left font-sans tracking-normal hover:bg-white/5"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-base leading-snug font-bold">{name}</span>
            {row.now && !open ? <span className="block truncate text-sm font-normal text-muted-foreground">{row.now}</span> : null}
          </span>
          <ChevronDown aria-hidden="true" className={open ? 'size-5 shrink-0 rotate-180 text-muted-foreground' : 'size-5 shrink-0 text-muted-foreground'} />
        </button>
      </h3>
      {open ? (
        <div id={box} className="flex flex-col gap-4 px-4 pt-1 pb-4">
          {item ? null : children}
          <ul className="flex flex-wrap gap-2">
            {questionsOf(state, section).map((q) => (
              <li key={q.id}>
                <Button variant="outline" size="sm" onClick={() => change((d) => changeFromCv(d, q.at, anchor))}>
                  <Pencil aria-hidden="true" />
                  {t(ASK[q.id])}
                </Button>
              </li>
            ))}
          </ul>
          {/* The lines of a job are long: its buttons come first, so they are seen without scrolling. */}
          {item ? children : null}
          <div className="flex flex-wrap gap-x-2 border-t border-line/25 pt-3">
            <Button variant="ghost" size="sm" onClick={() => ask('over')}>
              <RotateCcw aria-hidden="true" />
              {t('journey.start_over')}
            </Button>
            {item ? (
              <Button variant="ghost" size="sm" onClick={() => ask('delete')}>
                <Trash2 aria-hidden="true" />
                {t(item.part === 'job' ? 'journey.delete_experience' : 'journey.delete_school')}
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent closeLabel={t('app.close')}>
          <DialogHeader>
            <DialogTitle>{t(asking === 'delete' ? 'journey.delete_title' : 'journey.over_title', { name })}</DialogTitle>
            <DialogDescription>{t(asking === 'delete' ? 'journey.delete_body' : 'journey.over_body')}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col gap-2 sm:flex-row">
            <Button variant="outline" onClick={() => setConfirm(false)}>
              {t('journey.keep_it')}
            </Button>
            <Button
              onClick={() => {
                // The box fades out after an answer. A second click on it then must do nothing.
                if (!confirm) return;
                setConfirm(false);
                if (asking === 'over') return change((d) => startOver(d, section, anchor));
                if (!item) return;
                nav.apply((d) => removeItem(d, item.id));
                // The row is gone: the keyboard goes to the top of the list, not back to the top of the page.
                requestAnimationFrame(() => document.getElementById('change')?.focus({ preventScroll: true }));
              }}
            >
              {t(asking === 'delete' ? 'journey.delete_yes' : 'journey.start_over')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}

/** One more experience, or one more school. */
export function AddButton({ what, anchor }: { what: 'job' | 'school'; anchor: string }) {
  const t = useMarketT();
  const change = useChange();
  return (
    <Button variant="ghost" className="self-start" onClick={() => change((d) => addFromCv(d, what, anchor))}>
      <Plus aria-hidden="true" />
      {t(what === 'job' ? 'journey.add_experience' : 'journey.add_school')}
    </Button>
  );
}
