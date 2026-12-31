import { canDo, kits } from '@/content/generated/kits';
import { cards, rows } from '@/content/generated/decks';
import { scenarios, toolLadder } from '@/content/generated/skills';
import type { Lang, T } from '@/content/types';
import { cardFor } from '@/lib/cards';
import { cardLine } from '@/lib/cv/line';
import { skillById } from '@/lib/skills/infer';
import type { CvState } from '@/store/schema';

// Why the app names a skill (R-102): one of the person's own answers, in their own app language. Never a text written for the occasion.

type Reason = { key: string; text: string | T };

const LADDER = ['help', 'own', 'taught'] as const;

/** Every answer behind a skill, the most telling first: what they did, then what they said. */
function reasonsFor(state: CvState, skillId: string, lang: Lang, experienceId?: string): Reason[] {
  const market = state.settings.market;
  const usedIn = kits.flatMap((k) => k.knowledge.filter((x) => x.skill === skillId).flatMap((x) => x.usedIn));
  const did = state.experiences
    .filter((e) => !experienceId || e.id === experienceId)
    .flatMap((exp) =>
      exp.cards
        .filter((a) => a.sort !== 'not')
        .flatMap((a) => {
          const card = cardFor(exp, a.cardId);
          // Skills count from the card itself, as in infer.ts: a second front (R-90) says it in other words.
          const shows = cards.find((c) => c.id === a.cardId)?.skills.includes(skillId);
          const chip = Object.entries(a.picks).some(([rowId, ids]) => rows[rowId]?.chips.some((c) => ids.includes(c.id) && c.skills?.includes(skillId)));
          if (!card || !(shows || chip || usedIn.includes(a.cardId))) return [];
          return [{ key: `${exp.id}:${a.cardId}`, lots: a.sort === 'lots', text: cardLine(card, { lang, market, picks: a.picks, present: exp.current }) }];
        }),
    )
    .sort((a, b) => Number(b.lots) - Number(a.lots));
  const proofs = state.countOn.includes(skillId)
    ? (state.countOnProof?.[skillId] ?? []).flatMap((pid) => {
        const found = skillById.get(skillId)?.proofs?.find((p) => p.id === pid);
        return found ? [found.text] : [];
      })
    : [];
  const said = [
    ...state.scenarioAnswers.flatMap((a) => scenarios.find((s) => s.id === a.scenarioId)?.options.filter((o) => o.id === a.optionId && o.skill === skillId) ?? []).map((o) => o.text),
    ...state.tools.filter((x) => x.skillId === skillId).map((x) => toolLadder[LADDER.indexOf(x.ladder)]!.choice),
    ...canDo.filter((c) => c.skill === skillId && state.canDo.includes(c.card)).map((c) => c.text),
    ...proofs,
    ...(state.countOn.includes(skillId) && !proofs.length ? [skillById.get(skillId)?.says] : []),
  ].flatMap((text) => (text ? [{ key: text.en, text }] : []));
  return [...did, ...said];
}

/** One reason for each skill. Two skills get different ones when they can, so the list doesn't repeat itself. */
export function skillReasons(state: CvState, skillIds: string[], lang: Lang, experienceId?: string): Record<string, string | T | undefined> {
  const used = new Set<string>();
  return Object.fromEntries(
    skillIds.map((id) => {
      const all = reasonsFor(state, id, lang, experienceId);
      const reason = all.find((r) => !used.has(r.key)) ?? all[0];
      if (reason) used.add(reason.key);
      return [id, reason?.text];
    }),
  );
}
