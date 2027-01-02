'use client';

import { useLocale } from 'next-intl';
import { Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { EditText } from '@/components/cv/edit-text';
import { flyToCv } from '@/components/cv/fly-to-cv';
import { type SortDecision, SortDeck } from '@/components/deck/sort-deck';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { pickEn, pickFr } from '@/content/pick';
import { formatAmount, RESULT_ROW, splitPick, takesDecimals, withAmount } from '@/lib/pattern/amount';
import type { Chip as ChipT, Lang, Market } from '@/content/types';
import { useMarketT } from '@/i18n/use-market-t';
import { cardFor, oneTimeRow } from '@/lib/cards';
import { rowsForState } from '@/lib/cv/dynamic-rows';
import { cardLine, cardLineParts } from '@/lib/cv/line';
import { ownWords, writeOwn } from '@/lib/cv/own-words';
import { experienceEntry } from '@/lib/cv/view';
import type { FilledPart } from '@/lib/pattern/fill';
import { experienceHere } from '@/lib/journey/actions';
import { visibleCards } from '@/lib/journey/engine';
import { addedTasks, levelUpCards, MAX_CHIPS, MORE_TASKS, nextRound, remaining, scenesLeft, worldsFor } from '@/lib/journey/rounds';
import { foundSkills } from '@/lib/skills/infer';
import { skillReasons } from '@/lib/skills/reasons';
import { chipsFor, kitCanDoCardIds, kitForRole } from '@/lib/kits';
import { useSound } from '@/lib/sound/use-sound';
import { frScreen } from '@/lib/typography';
import type { CardAnswer, CvState, Experience } from '@/store/schema';
import { expOf, kindSuffix } from './experience';
import { PaperSnippet } from './paper-snippet';
import { TextField } from './parts';
import { useSay } from './say';
import { useDraft } from './use-draft';
import { SkillTicks, TickRow } from './skill-ticks';
import type { StepProps } from './types';

/** One CV line, with its meaning in the app language under it when the CV is in the other language (R-31). */
export function LinePreview({ text, meaning, cv }: { text: string; meaning?: string; cv: Lang }) {
  return (
    <div className="rounded-card bg-card p-4 shadow-raise">
      <p lang={cv === 'fr' ? 'fr' : 'en'} className="text-lg font-semibold">
        • {text}
      </p>
      {meaning && meaning !== text ? <p className="mt-1 pl-4 text-sm text-muted-foreground">{meaning}</p> : null}
    </div>
  );
}

/**
 * "Did you do anything else?" (R-116): the next tasks as a short list to tick, after the cards. A tick is saved at once.
 * Coming back shows what was ticked here, still ticked.
 */
function MoreTasks({ exp, canDo, canDoDepth, nav, writes }: { exp: Experience; canDo: string[]; canDoDepth?: CvState['canDoDepth']; nav: StepProps['nav']; writes: (d: SortDecision) => boolean }) {
  const t = useMarketT();
  const say = useSay();
  const play = useSound();
  const queue = remaining({ ...exp, canDo, canDoDepth });
  // The list stays still while the person taps: it only grows, from its end.
  const [ids, setIds] = useState<string[]>(() => [...addedTasks({ ...exp, canDo, canDoDepth }), ...queue.slice(0, MORE_TASKS)]);
  /** Answers taken off here: a second tap brings back their details too. */
  const off = useRef(new Map<string, CardAnswer>());
  const next = queue.filter((id) => !ids.includes(id)).slice(0, MORE_TASKS);

  const tap = (id: string, words: Element | null) => {
    const answer = exp.cards.find((c) => c.cardId === id);
    if (answer) off.current.set(id, answer);
    else if (writes({ id, sort: 'did' })) flyToCv(words);
    play(answer ? 'tap' : 'did');
    nav.apply((d) => {
      const e = experienceHere(d);
      if (answer) e.cards = e.cards.filter((c) => c.cardId !== id);
      else e.cards.push({ cardId: id, sort: 'did', picks: {}, hidden: false, ...off.current.get(id), order: Math.max(-1, ...e.cards.map((c) => c.order)) + 1 });
    });
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <ul data-enough aria-label={t('questions.S2_5m')} className="flex w-full flex-col gap-2">
        {ids.map((id) => (
          <TickRow key={id} title={say(cardFor(exp, id)!.front)} on={exp.cards.some((c) => c.cardId === id)} onTap={(words) => tap(id, words)} />
        ))}
      </ul>
      {next.length ? (
        <Button variant="ghost" onClick={() => setIds([...ids, ...next])}>
          {t('common.show_more')}
        </Button>
      ) : null}
    </div>
  );
}

/**
 * S2.5: the task cards, then a short list of other tasks (R-19 to R-21, R-27, R-28, R-116). Every choice is saved at once.
 * S2.5c: the same deck with a kit's own cards, when the role was named after sorting (R-76).
 */
export function SortStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const exp = expOf(state, entry.itemId);
  const deckIds = worldsFor({ decks: exp?.decks ?? [], roleId: exp?.roleId });
  const kitCards = entry.def.id === 'S2.5c' ? kitForRole(exp?.roleId)?.cards : undefined;
  // Coming back to cards already sorted opens on the list after them: more tasks are offered, never required.
  const back = !kitCards && Boolean(exp?.sortDone && exp.cards.length);
  const [round, setRound] = useState<string[]>(() =>
    back ? [] : (kitCards ?? (exp ? nextRound({ ...exp, canDo: state.canDo, canDoDepth: state.canDoDepth }) : nextRound({ decks: [], stuck: [], cards: [], rounds: 1 }))),
  );
  const [stuckOpen, setStuckOpen] = useState(false);

  const answers = exp?.cards ?? [];
  const decisions: SortDecision[] = round.flatMap((id) => {
    const a = answers.find((c) => c.cardId === id);
    return a ? [{ id, sort: a.sort }] : [];
  });
  const roundDone = decisions.length >= round.length;
  const deckCards = round.map((id) => ({ id, text: say(cardFor(exp, id)!.front) }));

  const onChange = (next: SortDecision[]) =>
    nav.apply((d) => {
      const e = experienceHere(d);
      if (next.length > decisions.length) {
        const added = next[next.length - 1]!;
        e.cards.push({ cardId: added.id, sort: added.sort, picks: {}, order: e.cards.length, hidden: false });
        // The cards are done: a reload opens on the list, not on new cards.
        e.sortDone = next.length >= round.length;
      } else {
        const removed = decisions[decisions.length - 1];
        e.cards = e.cards.filter((c) => c.cardId !== removed?.id);
      }
    });

  /** The CV shows four lines for each experience. A card with no room there doesn't fly to it (R-85). */
  const writes = ({ id, sort }: SortDecision) =>
    !exp || visibleCards({ ...exp, cards: [...exp.cards, { cardId: id, sort, picks: {}, order: exp.cards.length, hidden: false }] }).some((c) => c.cardId === id);

  /** Tasks kept, but with no room on the CV: said once the round is over, so the cards never move under a tap. */
  const more = exp ? exp.cards.filter((c) => c.sort !== 'not' && !c.hidden).length > visibleCards(exp).length : false;

  const stuckScene = (cardIds: string[]) => {
    const fresh = cardIds.filter((id) => !answers.some((a) => a.cardId === id));
    nav.apply((d) => {
      experienceHere(d).stuck = fresh;
    });
    const sortedInRound = round.filter((id) => answers.some((a) => a.cardId === id));
    setRound([...sortedInRound, ...fresh, ...round.filter((id) => !sortedInRound.includes(id) && !fresh.includes(id))].slice(0, Math.max(round.length, sortedInRound.length + fresh.length)));
    setStuckOpen(false);
  };

  const scenes = exp ? scenesLeft(exp) : [];
  // After "Your skills" (R-77), the cards follow the picks (including cross-role hats), not the place: the question is enough.
  const followsPicks = Boolean(kitCanDoCardIds(exp).some((id) => state.canDo.includes(id)));
  const intro = `folio.deck_intro_${deckIds[0]}` as 'folio.deck_intro_shops';

  return (
    <StepFrame
      {...frame}
      // The list starts like a new screen, so the keyboard follows.
      stepKey={roundDone ? `${frame.stepKey}:more` : frame.stepKey}
      question={roundDone ? t('questions.S2_5m') : t(`questions.S2_5${kindSuffix(exp)}`)}
      hint={roundDone ? t('journey.more_tasks_hint') : followsPicks ? undefined : t(intro)}
      note={roundDone && more ? t('journey.lines_full') : undefined}
      mood={roundDone ? 'happy' : 'thinking'}
      achieved={roundDone && round.length > 0}
      left={undefined}
      ways={
        !roundDone && scenes.length > 0 ? (
          <Button variant="ghost" size="sm" onClick={() => setStuckOpen((o) => !o)} aria-expanded={stuckOpen}>
            {t('common.im_stuck')}
          </Button>
        ) : undefined
      }
      // Nothing has to be ticked, so "Continue" is already the way to skip.
      onSkip={roundDone ? undefined : frame.onSkip}
      onContinue={roundDone ? () => nav.finish((d) => void (experienceHere(d).sortDone = true)) : undefined}
    >
      {stuckOpen && !roundDone ? (
        <div className="flex flex-col gap-2 rounded-card bg-card p-3 shadow-raise">
          {scenes.map((scene) => (
            <Button key={scene.title.en} variant="outline" className="h-auto justify-start py-2 text-left whitespace-normal" onClick={() => stuckScene(scene.cards)}>
              {say(scene.title)}
            </Button>
          ))}
        </div>
      ) : null}
      {roundDone ? (
        exp ? (
          <MoreTasks exp={exp} canDo={state.canDo} canDoDepth={state.canDoDepth} nav={nav} writes={writes} />
        ) : null
      ) : (
        <SortDeck cards={deckCards} decisions={decisions} onChange={onChange} onKeep={(card, d) => writes(d) && flyToCv(card)} />
      )}
    </StepFrame>
  );
}

const chipLabel = (chip: ChipT, ui: Lang, market: Market, say: (t: { en: string; fr: string | { CA: string; FR: string } }) => string) => {
  if (chip.label) return say(chip.label);
  const text = ui === 'en' ? pickEn(chip.en, market) : frScreen(pickFr(chip.fr, market));
  return text.charAt(0).toLocaleUpperCase(ui) + text.slice(1);
};

const RESULT_QUESTION = {
  tasks: 'journey.result_tasks',
  signups: 'journey.result_signups',
  faster: 'journey.result_faster',
  uptime: 'journey.result_uptime',
  deploys: 'journey.result_deploys',
  cost: 'journey.result_cost',
  time: 'journey.result_time',
  errors: 'journey.result_errors',
  easier: 'journey.result_easier',
  sooner: 'journey.result_sooner',
  support: 'journey.result_support',
  target: 'journey.result_target',
  above: 'journey.result_above',
  growth: 'journey.result_growth',
  won: 'journey.result_won',
  clients: 'journey.result_clients',
  meetings: 'journey.result_meetings',
  loyal: 'journey.result_loyal',
  more: 'journey.result_more',
  referrals: 'journey.result_referrals',
  quicker: 'journey.result_quicker',
  team: 'journey.result_team',
} as const;

/** A number for the result, if the person has one (R-118). A number that can't be right is left off the line. */
function ResultAmount({ chipId, n, onChange, onEnter }: { chipId: string; n?: number; onChange: (pick: string) => void; onEnter: () => void }) {
  const t = useMarketT();
  const lang = useLocale() as Lang;
  const decimals = takesDecimals(chipId);
  const [typed, setTyped] = useState(n ? (decimals ? formatAmount(n, lang) : String(n)) : '');
  const label = RESULT_QUESTION[chipId as keyof typeof RESULT_QUESTION];
  if (!label) return null;
  return (
    <TextField
      label={t(label)}
      help={t('journey.result_help')}
      inputMode={decimals ? 'decimal' : 'numeric'}
      autoComplete="off"
      value={typed}
      onChange={(value) => {
        const digits = value.replace(decimals ? /[^\d.,]/g : /\D/g, '').slice(0, 7);
        setTyped(digits);
        onChange(withAmount(chipId, digits));
      }}
      onEnter={onEnter}
    />
  );
}

/** S2.6: level up, one row at a time, up to 3 chips per card (R-22). The line grows as chips are added. */
export function LevelUpStep({ entry, state, nav, frame, topAt, ui, cv, market }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const play = useSound();
  const exp = expOf(state, entry.itemId);
  const [targets] = useState(() => (exp ? levelUpCards(exp, (id) => (cardFor(exp, id)?.rows.length ?? 0) > 0) : []));
  const [cardIndex, setCardIndex] = useState(0);
  const [rowIndex, setRowIndex] = useState(0);
  const [upgraded, setUpgraded] = useState(false);
  const [hoveredChipId, setHoveredChipId] = useState<string | undefined>(undefined);
  const [lastLanded, setLastLanded] = useState<{ rowId?: string; seq: number }>({ seq: 0 });

  const cardId = targets[cardIndex];
  const card = cardId ? cardFor(exp, cardId) : undefined;
  const answer = exp?.cards.find((c) => c.cardId === cardId);
  useDraft({ card: cardId });
  const picks = answer?.picks ?? {};
  const dynamicRows = rowsForState(state, picks);
  // The result (R-118) comes on top of the 3 details, so it is asked even when they are all there.
  const used = Object.entries(picks).reduce((n, [id, ids]) => n + (id === RESULT_ROW ? 0 : ids.length), 0);
  const hasResult = card?.rows.includes(RESULT_ROW) ?? false;
  const askable = (i: number) => card?.rows[i] === RESULT_ROW || used < MAX_CHIPS || Boolean(picks[card?.rows[i] ?? '']?.length);
  const found = card ? card.rows.findIndex((_, i) => i >= rowIndex && askable(i)) : -1;
  const rowAt = found === -1 ? rowIndex : found;
  const row = card ? dynamicRows[card.rows[rowAt] ?? ''] : undefined;
  const isResult = row?.id === RESULT_ROW;
  const chips = row && cardId ? chipsFor(row, cardId, picks[row.id]) : [];
  const budget = MAX_CHIPS - used + (row ? (picks[row.id]?.length ?? 0) : 0);
  const cardDone = !row || !askable(rowAt);

  const line = (lang: Lang) => (card ? cardLine(card, { lang, market, picks, present: exp?.current, rows: dynamicRows }) : '');

  const setPicks = (rowId: string, ids: string[]) =>
    nav.apply((d) => {
      const e = experienceHere(d);
      const a = e.cards.find((c) => c.cardId === cardId);
      if (a) a.picks = { ...a.picks, [rowId]: ids };
    });

  const nextRow = () => {
    setHoveredChipId(undefined);
    const after = rowAt + 1;
    if (!card || after >= card.rows.length) setUpgraded(true);
    setRowIndex(after);
  };

  const nextCard = () => {
    setHoveredChipId(undefined);
    setLastLanded({ seq: 0 });
    setUpgraded(false);
    setRowIndex(0);
    if (cardIndex + 1 >= targets.length) nav.finish();
    else setCardIndex(cardIndex + 1);
  };

  const pickChip = (chip: ChipT) => {
    if (!row) return;
    const current = picks[row.id] ?? [];
    if (row.multi) {
      const removing = current.includes(chip.id);
      const next = removing ? current.filter((x) => x !== chip.id) : current.length < budget ? [...current, chip.id] : current;
      setPicks(row.id, next);
      if (!removing && next.length > current.length) {
        setLastLanded((prev) => ({ rowId: row.id, seq: prev.seq + 1 }));
      }
      play('select');
      return;
    }
    setPicks(row.id, [chip.id]);
    setLastLanded((prev) => ({ rowId: row.id, seq: prev.seq + 1 }));
    play('lineLands');
    if (isResult) return; // a number can be added first
    if (!hasResult && used + 1 - current.length >= MAX_CHIPS) setUpgraded(true);
    nextRow();
  };

  if (!card) {
    return (
      <StepFrame {...frame} question={t('questions.S2_6')} onContinue={() => nav.finish()}>
        <p className="text-muted-foreground">{t('journey.no_skill_yet')}</p>
      </StepFrame>
    );
  }

  // A line in their own words (R-126) has no blanks to fill: it is shown as it is.
  const own = ownWords(answer?.own, cv);
  const showDone = upgraded || cardDone || Boolean(own);
  const stepBack = () => {
    setHoveredChipId(undefined);
    if (upgraded && !own) {
      setUpgraded(false);
      setRowIndex(Math.max(0, (card?.rows.length ?? 1) - 1));
    } else if (rowAt > 0 && !own) {
      let before = rowAt - 1;
      while (before > 0 && !askable(before)) before--;
      setRowIndex(before);
    } else if (cardIndex > 0) {
      setCardIndex(cardIndex - 1);
      setRowIndex(0);
      setUpgraded(false);
      setLastLanded({ seq: 0 });
    }
  };

  const sectionKey = exp?.kind === 'volunteer' ? 'journey.part_volunteer' : exp?.kind === 'other' ? 'journey.part_other' : 'journey.part_work';
  const entryView = exp ? experienceEntry(exp, cv, market, false, dynamicRows) : undefined;
  const roleSubtitle = [entryView?.title, exp?.place.trim()].filter(Boolean).join(' · ') || undefined;
  const partsWith = (previewChipId?: string) => cardLineParts(card, { lang: cv, market, picks, present: exp?.current, rows: dynamicRows, activeRowId: !showDone ? row?.id : undefined, previewChipId });
  const parts: FilledPart[] = own ? [{ kind: 'text', text: own }] : partsWith(!showDone ? hoveredChipId : undefined);
  const sizes = !showDone && row ? [partsWith(), ...chips.map((chip) => partsWith(chip.id))] : [];
  const totalSlots = Math.min(card.rows.length - (hasResult ? 1 : 0), MAX_CHIPS) + (hasResult ? 1 : 0);
  const result = isResult ? splitPick(picks[RESULT_ROW]?.[0] ?? '') : undefined;
  const filledSlots = card.rows.filter((rId) => (picks[rId]?.length ?? 0) > 0).length;

  const paper = (
    <PaperSnippet
      sectionHeading={t(sectionKey)}
      roleSubtitle={roleSubtitle}
      parts={parts}
      sizes={sizes}
      meaning={ui !== cv && !(own && !ownWords(answer?.own, ui)) ? (ownWords(answer?.own, ui) ?? line(ui)) : undefined}
      cv={cv}
      justLandedRowId={lastLanded.rowId}
      landSeq={lastLanded.seq}
      totalSlots={totalSlots}
      filledSlots={filledSlots}
      done={showDone}
    />
  );

  return (
    <StepFrame
      {...frame}
      stepKey={`${frame.stepKey}:${cardIndex}`}
      question={showDone ? t('folio.line_upgraded') : row ? say(row.question) : t('questions.S2_6')}
      hint={showDone ? undefined : row && row.id === oneTimeRow(card) ? t('journey.one_time') : cardIndex === 0 && rowIndex === 0 ? t('folio.level_up_start') : say(card.front)}
      mood={showDone ? 'happy' : 'thinking'}
      achieved={showDone}
      {...topAt(cardIndex / targets.length)}
      left={t('common.left_small', { n: targets.length - cardIndex })}
      onBack={(!own && (upgraded || rowIndex > 0)) || cardIndex > 0 ? stepBack : frame.onBack}
      ways={
        !showDone ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (row && !row.multi) setPicks(row.id, []);
              nextRow();
            }}
          >
            {t('common.dont_know')}
          </Button>
        ) : undefined
      }
      onContinue={showDone ? nextCard : row?.multi || result?.id ? nextRow : undefined}
      continueLabel={showDone ? t('journey.next_card') : undefined}
    >
      {showDone ? (
        <EditText
          key={cardId}
          text={own ?? line(cv)}
          suggestion={line(cv)}
          own={Boolean(own)}
          lang={cv}
          onWrite={(words) =>
            nav.apply((d) => {
              const a = experienceHere(d).cards.find((c) => c.cardId === cardId);
              if (a) writeOwn(a, cv, words, line(cv));
            })
          }
        >
          <div className="w-full">{paper}</div>
        </EditText>
      ) : (
        paper
      )}
      {!showDone && row ? (
        <div role="group" aria-label={say(row.question)} className="flex flex-wrap gap-2">
          {chips.map((chip) => {
            const on = (picks[row.id] ?? []).some((pick) => splitPick(pick).id === chip.id);
            const disabled = row.multi && !on && (picks[row.id]?.length ?? 0) >= budget;
            return (
              <Chip
                key={chip.id}
                selected={on}
                disabled={disabled}
                onPointerEnter={() => !disabled && setHoveredChipId(chip.id)}
                onPointerLeave={() => setHoveredChipId((cur) => (cur === chip.id ? undefined : cur))}
                onFocus={() => !disabled && setHoveredChipId(chip.id)}
                onBlur={() => setHoveredChipId((cur) => (cur === chip.id ? undefined : cur))}
                onSelectedChange={() => pickChip(chip)}
              >
                <span className="inline-flex items-center gap-1.5">
                  {!on ? <Plus aria-hidden="true" className="size-4 shrink-0 text-blurple-soft" strokeWidth={2.75} /> : null}
                  <span>{chipLabel(chip, ui, market, say)}</span>
                </span>
              </Chip>
            );
          })}
        </div>
      ) : null}
      {!showDone && result?.id ? <ResultAmount key={`${cardId}:${result.id}`} chipId={result.id} n={result.n} onChange={(pick) => setPicks(RESULT_ROW, [pick])} onEnter={nextRow} /> : null}
    </StepFrame>
  );
}

/** S2.7: the skills this experience shows, each with the answer behind it. One tap adds it (R-102). */
export function FoundSkillsStep({ entry, state, nav, frame, ui }: StepProps) {
  const t = useMarketT();
  // Set when the screen opens, so nothing moves or changes under a tap.
  const [skills] = useState(() => foundSkills(state, entry.itemId ?? ''));
  const [reasons] = useState(() => skillReasons(state, skills, ui, entry.itemId));
  const found = skills.length > 0;
  return (
    <StepFrame
      {...frame}
      question={found ? t('questions.S2_7') : t('journey.no_skill_yet')}
      hint={found ? t('journey.skills_from') : t('journey.skills_later')}
      mood={found ? 'proud' : 'thinking'}
      onContinue={() => nav.finish()}
    >
      {found ? <SkillTicks ids={skills} reasons={reasons} state={state} nav={nav} label={t('questions.S2_7')} /> : null}
    </StepFrame>
  );
}
