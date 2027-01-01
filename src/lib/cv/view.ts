import enMessages from '../../../messages/en.json';
import frMessages from '../../../messages/fr.json';
import { cardFor, orderedCards } from '@/lib/cards';
import { roleById } from '@/content/roles';
import { certificates, cvWords, education as educationLevels, introDurations, introFields, introGoals, introPatterns, languageLadder, languages as languageNames } from '@/content/generated/lists';
import { skillLabels } from '@/content/generated/skills';
import { inNorthAmerica, pick, pickEn, pickFr } from '@/content/pick';
import type { ChipRow, Lang, Market } from '@/content/types';
import { formatRange } from '@/lib/dates';
import { visibleCards } from '@/lib/journey/engine';
import { specialtyOf } from '@/lib/kits';
import { cvLinks } from '@/lib/links';
import { fillValues, frCityAfterA } from '@/lib/pattern/fill-values';
import { chosenSkills, skillById, skillOf } from '@/lib/skills/infer';
import { frTypography } from '@/lib/typography';
import type { CvState, Experience } from '@/store/schema';
import { rowsForState } from './dynamic-rows';
import { introField } from './intro-fields';
import { cardLine } from './line';
import { LANGUAGE_LEVELS } from './levels';

// The CV model (SDD section 11). The preview, the PDF and the plain text all read it (R-60).

export type SectionId = 'profile' | 'education' | 'work' | 'volunteer' | 'other' | 'skills' | 'languages' | 'certs';
export type CvLine = { text: string; key: string; hidden?: boolean };
export type CvEntry = {
  key: string;
  title: string;
  /** The typed title is in the other language (R-39). Marked in the preview only. */
  otherLang?: boolean;
  subtitle: string;
  bullets: CvLine[];
};
export type CvSection = { id: SectionId; heading: string; entries: CvEntry[]; lines: CvLine[] };
export type CvView = {
  lang: Lang;
  langTag: 'en-CA' | 'en-US' | 'fr-CA' | 'fr-FR';
  paper: 'LETTER' | 'A4';
  doc: string; // "CV", or "Resume" in English in the United States
  name: string;
  contactLine: string;
  /** Portfolio, GitHub, LinkedIn (R-118), on their own line under the contact details. */
  links: Array<{ id: string; text: string; href: string }>;
  sections: CvSection[];
  /** Every section in this CV's order with its heading, the empty ones included (for the CV map, R-79). */
  outline: Array<Pick<CvSection, 'id' | 'heading'>>;
  empty: boolean;
};

const messages = { en: enMessages, fr: frMessages };

const word = (key: string, lang: Lang, market: Market) => {
  const t = cvWords[key];
  if (!t) throw new Error(`Missing CV word ${key}`);
  return pick(t, lang, market);
};
const typo = (text: string, lang: Lang, market: Market) => (lang === 'fr' ? frTypography(text, market) : text);

function roleTitle(exp: Experience, lang: Lang, market: Market): { title: string; otherLang?: boolean } {
  const own = Boolean(exp.customTitle?.en?.trim() || exp.customTitle?.fr?.trim());
  if (exp.roleId && !own) {
    const role = specialtyOf(exp) ?? roleById(exp.roleId, exp.decks);
    if (role) return { title: lang === 'en' ? pickEn(role.en, market) : pickFr(role.fr[exp.titleForm], market) };
  }
  const typed = exp.customTitle;
  if (typed?.[lang]?.trim()) return { title: typed[lang].trim() };
  const other = typed?.[lang === 'en' ? 'fr' : 'en']?.trim();
  if (other) return { title: other, otherLang: true };
  return { title: '' };
}

const dateKey = (e: Experience) => (e.current ? 999999 : (e.end ?? e.start) ? ((e.end ?? e.start)!.year * 100 + ((e.end ?? e.start)!.month ?? 0)) : 0);

export function experienceEntry(
  exp: Experience,
  lang: Lang,
  market: Market,
  withHidden = false,
  customRows?: Record<string, ChipRow>,
): CvEntry {
  const { title, otherLang } = roleTitle(exp, lang, market);
  const dates = formatRange(exp.start, exp.end, exp.current, lang, market);
  const answers = withHidden
    ? orderedCards(exp)
    : visibleCards(exp);
  const bullets = answers.flatMap((a) => {
    const card = cardFor(exp, a.cardId);
    const rows = customRows ?? rowsForState(undefined, a.picks);
    return card ? [{ key: `${exp.id}:${a.cardId}`, text: cardLine(card, { lang, market, picks: a.picks, present: exp.current, rows }), hidden: a.hidden }] : [];
  });
  return { key: exp.id, title, otherLang, subtitle: [exp.place.trim(), dates].filter(Boolean).join(' | '), bullets };
}

function educationEntries(state: CvState, lang: Lang, market: Market): CvEntry[] {
  return state.education
    .filter((e) => e.levelId || e.school.trim())
    .map((e) => {
      const level = educationLevels.find((l) => l.id === e.levelId);
      const year = e.year ? String(e.year) : '';
      const status =
        !year ? '' : e.status === 'studying' ? word('expected', lang, market).replace('{year}', year) : e.status === 'partial' ? word('partial', lang, market).replace('{year}', year) : year;
      const where = [e.school.trim(), e.program.trim()].filter(Boolean).join(', ');
      return {
        key: e.id,
        title: level ? pick(level.name, lang, market) : where,
        subtitle: typo([level ? where : '', status].filter(Boolean).join(' | '), lang, market),
        bullets: [],
      };
    });
}

/** The two intro sentences (bible section 14). Empty when stage 6 has not been answered. */
export function introText(state: CvState, lang: Lang, market: Market, variant = state.profile.variant): string {
  const p = state.profile;
  // The field the user chose at S6.1 always leads (the others are kept only as options).
  const field = introField(state);
  const sentences: string[] = [];
  const f = field ? introFields[field] : undefined;
  if (f) {
    const duration = introDurations.find((d) => d.id === p.duration);
    const first = fillValues(pick(introPatterns[0], lang, market), {
      duration: duration ? pick(duration.text, lang, market) : undefined,
      field: pick(f.field, lang, market),
      where: pick(f.where, lang, market),
    });
    // Without a duration the English sentence starts with the field ("customer service…"): capitalize it.
    sentences.push(first.charAt(0).toLocaleUpperCase(lang) + first.slice(1));
  }
  const goal = introGoals.find((g) => g.id === p.goal);
  const strengths = p.strengths.map((id) => skillById.get(id)).filter((s) => s !== undefined);
  // "Try another wording" (S6.3) swaps the two strengths (bible section 14).
  if (variant % 2 === 1) strengths.reverse();
  if (goal && strengths.length === 2) {
    const name = (s: (typeof strengths)[number]) => {
      const n = pick(s.name, lang, market);
      return lang === 'fr' && !s.proper ? n.charAt(0).toLocaleLowerCase('fr') + n.slice(1) : n.charAt(0).toLocaleLowerCase('en') + n.slice(1);
    };
    const city = state.contact.city.split(',')[0]?.trim();
    const values = { s1: name(strengths[0]!), s2: name(strengths[1]!), goal: pick(goal.text, lang, market), city };
    let text = pick(introPatterns[1], lang, market);
    if (lang === 'fr' && city) text = text.replace('[ à {city}]', ` ${frCityAfterA(city)}`);
    sentences.push(fillValues(text, values));
  }
  return typo(sentences.join(' '), lang, market);
}

export type SkillKind = 'hard' | 'knowledge' | 'soft';

/** The CV's three skill lines, name by name. The live panel shows them while they are being picked (R-113). */
export function skillNames(state: CvState, chosen: readonly string[], lang: Lang, market: Market): Array<{ kind: SkillKind; label: string; names: Array<{ id: string; text: string }> }> {
  const basics = new Set(state.tools.filter((t) => t.ladder === 'help').map((t) => t.skillId));
  const name = (id: string, first: boolean) => {
    const s = skillOf(state, id);
    if (!s) return '';
    let n = pick(s.name, lang, market);
    if (lang === 'fr' && !s.proper && !first) n = n.charAt(0).toLocaleLowerCase('fr') + n.slice(1);
    return basics.has(id) ? `${n} ${messages[lang].journey.basics}` : n;
  };
  const prefix: Record<SkillKind, string> = { hard: 'h.', knowledge: 'k.', soft: 's.' };
  return (['hard', 'knowledge', 'soft'] as const).map((kind) => ({
    kind,
    label: typo(pick(skillLabels[kind], lang, market), lang, market),
    names: chosen.filter((id) => id.startsWith(prefix[kind])).map((id, i) => ({ id, text: name(id, i === 0 && lang === 'en') })),
  }));
}

const skillsLines = (state: CvState, lang: Lang, market: Market): CvLine[] =>
  skillNames(state, chosenSkills(state), lang, market)
    .filter((line) => line.names.length > 0)
    .map(({ kind, label, names }) => ({ key: kind, text: typo(`${label} ${names.map((n) => n.text).join(', ')}`, lang, market) }));

/** The CV's own heading for its skills. */
export const skillsHeading = (lang: Lang, market: Market): string => word('h_skills', lang, market);

function languageLines(state: CvState, lang: Lang, market: Market): CvLine[] {
  if (state.languages.length < 2) return [];
  return state.languages.map((l) => {
    const known = languageNames.find((n) => n.code === l.code);
    const name = known ? pick(known.name, lang, market) : (l.customName ?? '').trim();
    const level = l.level ? languageLadder[LANGUAGE_LEVELS.indexOf(l.level)] : undefined;
    const onCv = level ? pick(level.onCv, lang, market) : '';
    const text = !onCv ? name : lang === 'en' ? `${name}: ${onCv}` : `${name} : ${onCv}`;
    return { key: l.code, text: typo(text, lang, market) };
  });
}

function certLines(state: CvState, lang: Lang, market: Market): CvLine[] {
  return state.certificates.flatMap((c) => {
    const cert = certificates.find((x) => x.id === c.certId);
    if (!cert) return [];
    const name = pick(cert.name, lang, market);
    return [{ key: c.certId, text: typo(c.year ? `${name} (${c.year})` : name, lang, market) }];
  });
}

const SENIOR_TITLE = /(^|[^\p{L}])(senior|s[ée]nior|sr|lead|principal)(?![\p{L}])/iu;
const YEAR_OR_MORE = new Set(['y1to2', 'gt3']);

/** One job, but a year or more of it: work goes above education (PRD 10.1). Someone still studying keeps their studies first. */
function experienced(state: CvState, now = new Date()): boolean {
  const exp = state.experiences[0];
  if (!exp || exp.kind !== 'paid' || state.education.some((e) => e.status === 'studying')) return false;
  if (YEAR_OR_MORE.has(state.profile.duration ?? '')) return true;
  if (SENIOR_TITLE.test(`${exp.customTitle?.en ?? ''} ${exp.customTitle?.fr ?? ''}`)) return true;
  const end = exp.current ? { year: now.getFullYear(), month: now.getMonth() + 1 } : exp.end;
  if (!exp.start || !end) return false;
  return (end.year - exp.start.year) * 12 + (end.month ?? 1) - (exp.start.month ?? 1) >= 12;
}

export function toCvView(state: CvState, lang: Lang, market: Market, withHidden = false): CvView {
  const heading = (key: string) => word(key, lang, market);
  const section = (id: SectionId, key: string, entries: CvEntry[] = [], lines: CvLine[] = []): CvSection => ({ id, heading: heading(key), entries, lines });

  const rows = rowsForState(state);
  const byKind = (kind: Experience['kind']) =>
    state.experiences
      .filter((e) => (e.kind ?? 'other') === kind)
      .sort((a, b) => dateKey(b) - dateKey(a))
      .map((e) => experienceEntry(e, lang, market, withHidden, rows))
      .filter((e) => e.title || e.bullets.length > 0);

  const work = byKind('paid');
  const volunteer = byKind('volunteer');
  const other = byKind('other');
  const edu = educationEntries(state, lang, market);
  const intro = introText(state, lang, market);
  const eduFirst = work.length === 0 || (state.experiences.length < 2 && !experienced(state));

  const order: SectionId[] = eduFirst
    ? ['profile', 'education', 'work', 'volunteer', 'other', 'skills', 'languages', 'certs']
    : ['profile', 'work', 'volunteer', 'other', 'education', 'skills', 'languages', 'certs'];
  const all: Record<SectionId, CvSection> = {
    profile: section('profile', 'h_profile', [], intro ? [{ key: 'intro', text: intro }] : []),
    education: section('education', 'h_education', edu),
    work: section('work', 'h_work', work),
    volunteer: section('volunteer', 'h_volunteer', volunteer),
    other: section('other', 'h_other', other),
    skills: section('skills', 'h_skills', [], skillsLines(state, lang, market)),
    languages: section('languages', 'h_languages', [], languageLines(state, lang, market)),
    certs: section('certs', 'h_certs', [], certLines(state, lang, market)),
  };
  // Only sections with something in them are on the CV.
  const sections = order.map((id) => all[id]).filter((s) => s.entries.length > 0 || s.lines.length > 0);

  const c = state.contact;
  return {
    lang,
    langTag: lang === 'en' ? (market === 'US' ? 'en-US' : 'en-CA') : inNorthAmerica(market) ? 'fr-CA' : 'fr-FR',
    doc: word('doc', lang, market),
    paper: inNorthAmerica(market) ? 'LETTER' : 'A4',
    name: c.name.trim(),
    contactLine: [c.city, c.phone, c.email].map((x) => x.trim()).filter(Boolean).join(' | '),
    links: cvLinks(state),
    sections,
    outline: order.map((id) => ({ id, heading: all[id].heading })),
    empty: !c.name.trim() && sections.length === 0,
  };
}

/** Plain text for job forms (SDD section 12.2). Same model as the PDF. */
export function toPlainText(view: CvView): string {
  const out: string[] = [];
  if (view.name) out.push(view.name.toLocaleUpperCase(view.lang));
  if (view.contactLine) out.push(view.contactLine);
  if (view.links.length) out.push(view.links.map((l) => l.text).join(' | '));
  for (const s of view.sections) {
    out.push('', s.heading.toLocaleUpperCase(view.lang));
    for (const line of s.lines) out.push(line.text);
    for (const e of s.entries) {
      if (e.title) out.push(e.title);
      if (e.subtitle) out.push(e.subtitle);
      for (const b of e.bullets) out.push(`- ${b.text}`);
    }
  }
  return `${out.join('\n').trim()}\n`;
}

/** Safe PDF file name (R-56): Amina-Diallo-CV-FR.pdf. */
export function pdfFileName(name: string, lang: Lang, market: Market): string {
  const safe = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^A-Za-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return `${safe ? `${safe}-` : ''}${word('doc', lang, market)}-${lang.toUpperCase()}.pdf`;
}

