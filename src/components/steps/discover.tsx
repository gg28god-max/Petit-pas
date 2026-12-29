'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import { flyToCv } from '@/components/cv/fly-to-cv';
import { type SortDecision, SortDeck } from '@/components/deck/sort-deck';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { rows } from '@/content/generated/decks';
import { pickEn, pickFr } from '@/content/pick';
import type { Chip as ChipT, Lang, Market, Scene } from '@/content/types';
import { useMarketT } from '@/i18n/use-market-t';
import { cardFor, oneTimeRow } from '@/lib/cards';
import { cardLine, cardLineParts } from '@/lib/cv/line';
import { experienceEntry } from '@/lib/cv/view';
import { experienceHere } from '@/lib/journey/actions';
import { visibleCards } from '@/lib/journey/engine';
import { levelUpCards, MAX_CHIPS, nextRound, remaining, scenesLeft, worldsFor } from '@/lib/journey/rounds';
import { foundSkills } from '@/lib/skills/infer';
import { skillReasons } from '@/lib/skills/reasons';
import { kitForRole } from '@/lib/kits';
import { useSound } from '@/lib/sound/use-sound';
import { frScreen } from '@/lib/typography';
import { expOf, kindSuffix } from './experience';
import { PaperSnippet } from './paper-snippet';
import { useSay } from './say';
import { useDraft } from './use-draft';
import { SkillTicks } from './skill-ticks';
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
 * S2.5: the sort deck in rounds (R-19 to R-21, R-27, R-28). Every choice is saved at once.
 * S2.5c: the same deck with a kit's own cards, when the role was named after sorting (R-76).
 */
export function SortStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const exp = expOf(state, entry.itemId);
  const deckIds = worldsFor({ decks: exp?.decks ?? [], roleId: exp?.roleId });
  const kitCards = entry.def.id === 'S2.5c' ? kitForRole(exp?.roleId)?.cards : undefined;
  // Coming back to cards already sorted opens on the end of the round: more cards are offered, never required.
  const back = !kitCards && Boolean(exp?.sortDone && exp.cards.length);
  const [round, setRound] = useState<string[]>(() => back ? [] : kitCards ?? (exp ? nextRound({ ...exp, canDo: state.canDo }) : nextRound({ decks: [], stuck: [], cards: [], rounds: 1 })));
  const [stuckOpen, setStuckOpen] = useState(false);
  /** The moment picked at the end of a round (R-106). */
  const [moment, setMoment] = useState<Scene>();
  /** Counts the rounds opened here, so each one starts like a new screen and the keyboard follows. */
  const [opened, setOpened] = useState(0);

  const answers = exp?.cards ?? [];
  const decisions: SortDecision[] = round.flatMap((id) => {
    const a = answers.find((c) => c.cardId === id);
    return a ? [{ id, sort: a.sort }] : [];
  });
  const roundDone = decisions.length >= round.length;
  const left = exp ? remaining(exp).length : 0;
  const deckCards = round.map((id) => ({ id, text: say(cardFor(exp, id)!.front) }));

  const onChange = (next: SortDecision[]) =>
    nav.apply((d) => {
      const e = experienceHere(d);
      if (next.length > decisions.length) {
        const added = next[next.length - 1]!;
        e.cards.push({ cardId: added.id, sort: added.sort, picks: {}, order: e.cards.length, hidden: false });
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

  const moreCards = () => {
    nav.apply((d) => {
      experienceHere(d).rounds += 1;
    });
    const e = experienceHere(structuredClone(state));
    setRound(nextRound({ ...e, canDo: state.canDo, rounds: (exp?.rounds ?? 1) + 1 }));
    setMoment(undefined);
    setOpened((n) => n + 1);
  };

  /** "Did we miss something?" (R-106): a short round with that moment's cards. */
  const missedMoment = (scene: Scene) => {
    nav.apply((d) => {
      const e = experienceHere(d);
      e.rounds += 1;
      e.stuck = scene.cards;
    });
    setRound(scene.cards);
    setMoment(scene);
    setOpened((n) => n + 1);
  };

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
  // After "Your skills" (R-77), the cards look for real examples of what was picked.
  const kit = kitForRole(exp?.roleId);
  const followsPicks = Boolean(kit && [...kit.cards, ...kit.more].some((id) => state.canDo.includes(id)));
  const intro = `folio.deck_intro_${deckIds[0]}` as 'folio.deck_intro_shops';

  return (
    <StepFrame
      {...frame}
      stepKey={`${frame.stepKey}:${opened}`}
      question={roundDone ? t('folio.end_of_a_round') : t(`questions.S2_5${kindSuffix(exp)}`)}
      hint={roundDone ? (more ? t('journey.lines_full') : undefined) : moment ? say(moment.title) : followsPicks ? t('journey.pick_real_hint') : t(intro)}
      mood={roundDone ? 'happy' : 'thinking'}
      achieved={roundDone && round.length > 0}
      left={undefined}
      ways={
        !roundDone && !moment && scenes.length > 0 ? (
          <Button variant="ghost" size="sm" onClick={() => setStuckOpen((o) => !o)} aria-expanded={stuckOpen}>
            {t('common.im_stuck')}
          </Button>
        ) : undefined
      }
      onContinue={roundDone ? () => nav.finish((d) => void (experienceHere(d).sortDone = true)) : undefined}
      continueLabel={left > 0 ? t('common.enough') : t('common.continue')}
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
        <div className="flex flex-col items-center gap-3">
          <p className="text-lg font-semibold">{t('folio.during_sorting', { n: left })}</p>
          {left > 0 ? (
            <Button size="lg" variant="secondary" onClick={moreCards}>
              {t('common.show_more')}
            </Button>
          ) : null}
          {scenes.length > 0 ? (
            <section id="missed" aria-labelledby="missed-title" className="mt-5 w-full text-center">
              <h2 id="missed-title" className="font-heading text-xl font-semibold">
                {t('journey.missed_title')}
              </h2>
              <p className="mt-1 text-muted-foreground">{t('journey.missed_hint')}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {scenes.map((scene) => (
                  <Button key={scene.title.en} variant="outline" className="h-auto min-h-12 py-2 whitespace-normal" onClick={() => missedMoment(scene)}>
                    {say(scene.title)}
                  </Button>
                ))}
              </div>
            </section>
          ) : null}
        </div>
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
  const used = Object.values(picks).reduce((n, ids) => n + ids.length, 0);
  const row = card ? rows[card.rows[rowIndex] ?? ''] : undefined;
  const budget = MAX_CHIPS - used + (row ? (picks[row.id]?.length ?? 0) : 0);
  const cardDone = !row || (used >= MAX_CHIPS && !(row && picks[row.id]?.length));

  const line = (lang: Lang) => (card ? cardLine(card, { lang, market, picks, present: exp?.current }) : '');

  const setPicks = (rowId: string, ids: string[]) =>
    nav.apply((d) => {
      const e = experienceHere(d);
      const a = e.cards.find((c) => c.cardId === cardId);
      if (a) a.picks = { ...a.picks, [rowId]: ids };
    });

  const nextRow = () => {
    setHoveredChipId(undefined);
    const after = rowIndex + 1;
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
    if (used + 1 - current.length >= MAX_CHIPS) setUpgraded(true);
    nextRow();
  };

  if (!card) {
    return (
      <StepFrame {...frame} question={t('questions.S2_6')} onContinue={() => nav.finish()}>
        <p className="text-muted-foreground">{t('journey.no_skill_yet')}</p>
      </StepFrame>
    );
  }

  const showDone = upgraded || cardDone;
  const stepBack = () => {
    setHoveredChipId(undefined);
    if (upgraded) {
      setUpgraded(false);
      setRowIndex(Math.max(0, (card?.rows.length ?? 1) - 1));
    } else if (rowIndex > 0) {
      setRowIndex(rowIndex - 1);
    } else if (cardIndex > 0) {
      setCardIndex(cardIndex - 1);
      setRowIndex(0);
      setUpgraded(false);
      setLastLanded({ seq: 0 });
    }
  };

  const sectionKey = exp?.kind === 'volunteer' ? 'journey.part_volunteer' : exp?.kind === 'other' ? 'journey.part_other' : 'journey.part_work';
  const entryView = exp ? experienceEntry(exp, cv, market) : undefined;
  const roleSubtitle = [entryView?.title, exp?.place.trim()].filter(Boolean).join(' · ') || undefined;
  const partsWith = (previewChipId?: string) =>
    cardLineParts(card, { lang: cv, market, picks, present: exp?.current, activeRowId: !showDone ? row?.id : undefined, previewChipId });
  const parts = partsWith(!showDone ? hoveredChipId : undefined);
  const sizes = !showDone && row ? [partsWith(), ...row.chips.map((chip) => partsWith(chip.id))] : [];
  const totalSlots = Math.min(card.rows.length, MAX_CHIPS);
  const filledSlots = card.rows.filter((rId) => (picks[rId]?.length ?? 0) > 0).length;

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
      onBack={upgraded || rowIndex > 0 || cardIndex > 0 ? stepBack : frame.onBack}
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
      onContinue={showDone ? nextCard : row?.multi ? nextRow : undefined}
      continueLabel={showDone ? t('journey.next_card') : undefined}
    >
      <PaperSnippet
        sectionHeading={t(sectionKey)}
        roleSubtitle={roleSubtitle}
        parts={parts}
        sizes={sizes}
        meaning={ui !== cv ? line(ui) : undefined}
        cv={cv}
        justLandedRowId={lastLanded.rowId}
        landSeq={lastLanded.seq}
        totalSlots={totalSlots}
        filledSlots={filledSlots}
        done={showDone}
      />
      {!showDone && row ? (
        <div role="group" aria-label={say(row.question)} className="flex flex-wrap gap-2">
          {row.chips.map((chip) => {
            const on = (picks[row.id] ?? []).includes(chip.id);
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
