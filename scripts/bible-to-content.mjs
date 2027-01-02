// Copies structured content from the content bible into src/content/generated/*.ts.
// Sections: 7 chip rows, 8 decks and role kits, 9.1 scenarios, 10 skills, 11 education, 12 languages,
// 13 certificates, 14 intro, 15 checklist, 16 credits, 17 CV words.
// The bible (docs/03-content-bible.md) is the source of truth for every word (CLAUDE.md).
// Run: npm run content (also part of npm run messages). It stops on anything it can't read.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const BIBLE = 'docs/03-content-bible.md';
const OUT = 'src/content/generated';
const md = readFileSync(BIBLE, 'utf8').replace(/\r\n/g, '\n');
const problems = [];
const fail = (where, message) => problems.push(`${where}: ${message}`);

// ---------- reading helpers ----------

function splitRow(row) {
  return row
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((c) => c.trim().replace(/\\\|/g, '|'));
}

/** Lines of a section, from a heading line (exact start) to the next heading of the same or higher level. */
function block(startsWith) {
  const lines = md.split('\n');
  const start = lines.findIndex((l) => l.startsWith(startsWith));
  if (start === -1) throw new Error(`Heading not found: ${startsWith}`);
  const level = startsWith.match(/^#+/)[0].length;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    const m = lines[i].match(/^(#+) /);
    if (m && m[1].length <= level) {
      end = i;
      break;
    }
  }
  return lines.slice(start, end);
}

/** Tables inside some lines, each with the bold label (or ### heading) above it. Header row removed. */
function tables(lines) {
  const out = [];
  let label = null;
  let current = null;
  for (const line of lines) {
    const bold = line.match(/^\*\*(.+?)\*\*/);
    if (bold) label = bold[1];
    const heading = line.match(/^#{3,4} (.+)$/);
    if (heading) label = heading[1];
    if (line.startsWith('|')) {
      if (!current) {
        current = { label, rows: [], header: null };
        out.push(current);
      }
      if (/^\|[\s|:-]+\|$/.test(line)) continue;
      if (!current.header) current.header = splitRow(line);
      else current.rows.push(splitRow(line));
    } else current = null;
  }
  return out;
}

// Curly apostrophes and quotes, as in messages (scripts/bible-to-messages.mjs).
const polish = (s) =>
  s
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/'/g, '\u2019')
    .replace(/"([^"]*)"/g, '\u201C$1\u201D')
    .trim();

/** "Québec text · *France:* France text" → Fr */
function fr(cell, where) {
  const [ca, fra, extra] = cell.split(' · *France:* ');
  if (extra !== undefined) fail(where, 'two France versions');
  if (!ca) fail(where, 'missing French');
  return fra ? { CA: polish(ca), FR: polish(fra) } : polish(ca ?? '');
}

/** "English / Français · *France:* France" → T. Splits on the first " / ". */
function both(cell, where) {
  const [main, fra] = cell.split(' · *France:* ');
  const cut = main.indexOf(' / ');
  if (cut === -1) {
    fail(where, `no " / " between English and French in "${cell}"`);
    return { en: polish(main), fr: polish(main) };
  }
  const en = polish(main.slice(0, cut));
  const frCa = polish(main.slice(cut + 3));
  return { en, fr: fra ? { CA: frCa, FR: polish(fra) } : frCa };
}

/** "text · label: X · *France:* text · label: Y" (bible section 7 shared rows) */
function cellWithLabel(cell) {
  const [ca, fra] = cell.split(' · *France:* ');
  const read = (part) => {
    const [text, label] = part.split(' · label: ');
    return { text: polish(text), label: label ? polish(label) : undefined };
  };
  return { ca: read(ca), fr: fra ? read(fra) : undefined };
}

const capital = (s) => s.charAt(0).toLocaleUpperCase('fr') + s.slice(1);
const frOf = (ca, fra) => (fra && fra !== ca ? { CA: ca, FR: fra } : ca);

// ---------- section 7: shared rows ----------

const rows = {};

function rowQuestion(heading, where) {
  // "often · How often? · À quelle fréquence ?"
  const [id, en, frText] = heading.split(' · ');
  if (!frText) fail(where, `cannot read row heading "${heading}"`);
  return { id, question: { en: polish(en), fr: polish(frText ?? '') } };
}

function sharedSimpleRow(heading, proofFor = () => undefined) {
  const lines = block(`### ${heading}`);
  const { id, question } = rowQuestion(heading, heading);
  const t = tables(lines)[0];
  const chips = t.rows.map(([chipId, enCell, frCell]) => {
    const e = cellWithLabel(enCell);
    const f = cellWithLabel(frCell);
    const frText = frOf(f.ca.text, f.fr?.text);
    const frLabel = f.ca.label ? frOf(f.ca.label, f.fr?.label ?? f.ca.label) : f.fr?.label ? frOf(capital(f.ca.text), f.fr.label) : undefined;
    const chip = { id: chipId, en: e.ca.text, fr: frText, skills: [] };
    if (e.ca.label || frLabel) {
      chip.label = { en: e.ca.label ?? capital(e.ca.text), fr: frLabel ?? labelFromFr(frText) };
    }
    const proof = proofFor(chipId);
    if (proof) chip.proof = proof;
    return chip;
  });
  rows[id] = { id, question, chips };
}

function labelFromFr(value) {
  return typeof value === 'string' ? capital(value) : { CA: capital(value.CA), FR: capital(value.FR) };
}

sharedSimpleRow('often · How often? · À quelle fréquence ?', (id) => (id === 'occasional' ? undefined : 'repetition'));
sharedSimpleRow('when · When? · Quand ?');
sharedSimpleRow('team · Who with? · Avec qui ?');

{
  // Results (R-118): each chip has a second wording with a number, kept as the form "n".
  const heading = "task.result · What got better? · Qu'est-ce que ça a donné ?";
  sharedSimpleRow(heading);
  for (const [chipId, , , enCell, frCell, kitId] of tables(block(`### ${heading}`))[0].rows) {
    const chip = rows['task.result'].chips.find((c) => c.id === chipId);
    if (!enCell?.includes('{n}') || !frCell?.includes('{n}')) fail('task.result', `chip ${chipId} has no {n}`);
    const offered = (kitId ?? '').split(',').map((x) => x.trim()).filter(Boolean);
    for (const x of offered) if (!/^(all|ux|dev|[A-Z]{2}\d{1,2})$/.test(x)) fail('task.result', `chip ${chipId}: offered to "${x}"?`);
    if (!offered.length) fail('task.result', `chip ${chipId}: offered to nobody`);
    if (!offered.includes('all')) chip.onlyFor = offered;
    chip.formsEn = { n: polish(enCell ?? '') };
    chip.formsFr = { n: fr(frCell ?? '', `task.result ${chipId}`) };
  }
}

{
  // perDay: named forms; v20 and v50 reuse the v10 forms with other numbers.
  const heading = 'perDay · How many a day? · Combien par jour ?';
  const { id, question } = rowQuestion(heading, heading);
  const t = tables(block(`### ${heading}`))[0];
  const readForms = (cell) =>
    Object.fromEntries(
      cell.split(' · ').map((part) => {
        const m = part.match(/^([A-Za-z]+): (.+)$/);
        if (!m) fail('perDay', `cannot read form "${part}"`);
        return [m?.[1], polish(m?.[2] ?? '')];
      }),
    );
  let base = null;
  const chips = [];
  for (const [chipCell, enCell, frCell] of t.rows) {
    const m = chipCell.match(/^(v\d+) · (.+) \/ (.+)$/);
    if (!m) {
      fail('perDay', `cannot read chip "${chipCell}"`);
      continue;
    }
    const [, chipId, labelEn, labelFr] = m;
    let formsEn;
    let formsFr;
    if (enCell.startsWith('same forms with')) {
      const enNumber = enCell.match(/"(.+)"/)?.[1];
      const frNumber = frCell.match(/« (.+) »/)?.[1];
      formsEn = Object.fromEntries(Object.entries(base.formsEn).map(([k, v]) => [k, v.replace(base.labelEn, enNumber)]));
      formsFr = Object.fromEntries(Object.entries(base.formsFr).map(([k, v]) => [k, v.replace(base.labelFr, frNumber)]));
    } else {
      formsEn = readForms(enCell);
      formsFr = readForms(frCell);
      if (!base) base = { formsEn, formsFr, labelEn, labelFr };
    }
    const chip = {
      id: chipId,
      en: polish(labelEn),
      fr: polish(labelFr),
      formsEn,
      formsFr,
      label: { en: polish(labelEn), fr: polish(labelFr) },
      skills: [],
    };
    if (chipId !== 'v10') chip.proof = 'scale'; // "Proof: scale for 20 and up"
    chips.push(chip);
  }
  rows[id] = { id, question, chips };
}

{
  const heading = 'who · For whom? · Pour qui ?';
  const { id, question } = rowQuestion(heading, heading);
  const t = tables(block(`### ${heading}`))[0];
  rows[id] = {
    id,
    question,
    chips: t.rows.map(([chipId, enCell, frCell]) => {
      const e = cellWithLabel(enCell);
      const formsFr = Object.fromEntries(
        frCell.split(' · ').map((part) => {
          const m = part.match(/^([a-z]+): (.+)$/);
          if (!m) fail('who', `cannot read form "${part}"`);
          return [m?.[1], polish(m?.[2] ?? '')];
        }),
      );
      const chip = { id: chipId, en: e.ca.text, fr: formsFr.avec.replace(/^avec /, ''), formsFr, skills: [] };
      if (e.ca.label) chip.label = { en: e.ca.label, fr: capital(chip.fr) };
      // "Choosing customers also adds s.customer-service as a skill signal."
      if (chipId === 'customers') chip.skills.push('s.customer-service');
      return chip;
    }),
  };
}

{
  // Tool rows: | Row | Chip | En | Fr | Skill |. The question is in the bible's line above the table.
  const lines = block('### Tool rows');
  const intro = lines.find((l) => l.startsWith('**Question:**'));
  const q = intro ? both(intro.replace('**Question:** ', '').replace(/\.$/, ''), 'tool rows') : null;
  if (!q) fail('tool rows', 'missing **Question:** line');
  for (const [rowId, chipId, enCell, frCell, skill] of tables(lines)[0].rows) {
    const e = cellWithLabel(enCell);
    const f = cellWithLabel(frCell);
    const frText = frOf(f.ca.text, f.fr?.text);
    const chip = { id: chipId, en: e.ca.text, fr: frText, skills: [skill] };
    if (e.ca.label || f.ca.label) chip.label = { en: e.ca.label ?? capital(e.ca.text), fr: f.ca.label ? frOf(f.ca.label, f.fr?.label ?? f.ca.label) : labelFromFr(frText) };
    rows[rowId] ??= { id: rowId, question: q, chips: [] };
    rows[rowId].chips.push(chip);
  }
}

// ---------- section 8: decks ----------

/** Card-only chips: "id: En (label: X) · now: Present → Fr (label: Y) · *France:* Fr (label: Z) · …" */
function readChips(cell, where) {
  const parts = cell.split(' · ');
  const chips = [];
  for (const part of parts) {
    const last = chips[chips.length - 1];
    if (part.startsWith('*France:* ')) {
      if (!last) fail(where, 'France version before any chip');
      else last.frFr = part.slice(10);
      continue;
    }
    if (part.startsWith('now: ')) {
      if (!last) fail(where, '"now:" before any chip');
      else last.nowPart = part.slice(5);
      continue;
    }
    const m = part.match(/^([a-z0-9]+): (.+)$/);
    if (!m) {
      fail(where, `cannot read chip "${part}"`);
      continue;
    }
    chips.push({ id: m[1], enPart: m[2] });
  }
  const label = (s) => {
    const m = s.match(/^(.*?) \(label: (.+)\)$/);
    return m ? { text: m[1], label: m[2] } : { text: s, label: undefined };
  };
  return chips.map((c) => {
    // The arrow sits after the "now:" part when there is one.
    const arrowSource = c.nowPart ?? c.enPart;
    const [left, right] = arrowSource.split(' → ');
    if (right === undefined) fail(where, `chip ${c.id} has no →`);
    const enSide = label(c.nowPart ? c.enPart : left);
    const nowSide = c.nowPart ? label(left) : null;
    const frSide = label(right ?? '');
    const frFrSide = c.frFr ? label(c.frFr) : null;
    const chip = { id: c.id, en: polish(enSide.text), fr: frOf(polish(frSide.text), frFrSide && polish(frFrSide.text)), skills: [] };
    if (nowSide) chip.enNow = polish(nowSide.text);
    if (enSide.label || frSide.label || frFrSide?.label) {
      const frCa = frSide.label ? polish(frSide.label) : capital(polish(frSide.text));
      const frFrLabel = frFrSide ? (frFrSide.label ? polish(frFrSide.label) : capital(polish(frFrSide.text))) : frCa;
      chip.label = { en: enSide.label ? polish(enSide.label) : capital(chip.en), fr: frOf(frCa, frFrLabel) };
    }
    return chip;
  });
}

/** Extra column: proof and skills per chip. */
function applyExtra(row, extra, where) {
  if (!extra) return;
  const byId = Object.fromEntries(row.chips.map((c) => [c.id, c]));
  const target = (id) => {
    if (!byId[id]) fail(where, `extra names unknown chip ${id}`);
    return byId[id];
  };
  let rest = extra;
  const all = rest.match(/^All: proof \((\w+)\)\.\s*/);
  if (all) {
    for (const c of row.chips) c.proof = all[1];
    rest = rest.slice(all[0].length);
  }
  const skillsList = rest.match(/^Skills: (.+)$/);
  if (skillsList) {
    for (const pair of skillsList[1].split(' · ')) {
      const [id, skill] = pair.split(' ');
      target(id)?.skills.push(skill);
    }
    return;
  }
  for (const segment of rest.split(' · ').filter(Boolean)) {
    const m = segment.match(/^([a-z0-9, ]+): (.+)$/);
    const ids = m ? m[1].split(', ') : row.chips.map((c) => c.id);
    const specs = (m ? m[2] : segment).split(', ');
    for (const spec of specs) {
      const skill = spec.match(/^skill ([sh]\.[a-z-]+)$/);
      const proof = spec.match(/^proof \((\w+)\)$/);
      if (!skill && !proof) fail(where, `cannot read extra "${spec}"`);
      for (const id of ids) {
        const c = target(id);
        if (!c) continue;
        if (skill) c.skills.push(skill[1]);
        if (proof) c.proof = proof[1];
      }
    }
  }
}

function readCardLine(cell, id) {
  const [enPart, frPart] = cell.split('<br>');
  const e = enPart?.match(/^En: \*\*(.+?) \/ (.+?)\*\* · `([^`]*)`$/);
  const f = frPart?.match(/^Fr: `([^`]*)`(?: · \*France:\* `([^`]*)`)?$/);
  if (!e) fail(id, `cannot read English line "${enPart}"`);
  if (!f) fail(id, `cannot read French line "${frPart}"`);
  return {
    en: { past: polish(e?.[1] ?? ''), present: polish(e?.[2] ?? ''), rest: polish(e?.[3] ?? '') },
    fr: frOf(polish(f?.[1] ?? ''), f?.[2] && polish(f[2])),
  };
}

const DECKS = [
  ['universal', '### 8.1 '],
  ['shops', '### 8.2 '],
  ['office', '### 8.3 '],
  ['digital', '### 8.4 '],
  ['school', '### 8.5 '],
  ['caring', '### 8.6 '],
];
const cards = [];
const decks = [];
const samples = [];

/** A card table (decks and kits). Adds the cards and returns their IDs. */
function readCards(rowsOfTable, deckId) {
  return rowsOfTable.map(([id, front, line, rowCell, skillCell]) => {
    const [skillPart, noc] = skillCell.split('. NOC ');
    const card = {
      id,
      deck: deckId,
      front: both(front, id),
      ...readCardLine(line, id),
      rows: rowCell ? rowCell.split(', ').map((r) => r.trim()) : [],
      skills: skillPart.split(', ').map((s) => s.trim()),
    };
    if (noc) card.noc = noc.trim();
    if (cards.some((c) => c.id === id)) fail(id, 'card defined twice');
    cards.push(card);
    return id;
  });
}

/** The words a card uses outside the family (8.6): same card, same skills. */
function readOutsideFamily(table) {
  for (const [id, front, line, rowCell] of table?.rows ?? []) {
    const card = cards.find((c) => c.id === id);
    if (!card) fail(id, 'words for an unknown card');
    else card.outsideFamily = { front: both(front, `${id} outside the family`), ...readCardLine(line, id), rows: rowCell.split(', ').map((r) => r.trim()) };
  }
}

/** Card-only rows (decks and kits). */
function readRows(ts) {
  for (const t of ts.filter((x) => x.header[0] === 'Row')) {
    for (const [rowId, question, chipCell, extra] of t.rows) {
      // "(multi)" after the English question marks a row where several chips can be chosen.
      const multi = question.includes(' (multi) / ');
      const row = { id: rowId, question: both(question.replace(' (multi) / ', ' / '), rowId), chips: readChips(chipCell, rowId) };
      if (multi) row.multi = true;
      applyExtra(row, extra, rowId);
      if (rows[rowId]) fail(rowId, 'row defined twice');
      rows[rowId] = row;
    }
  }
}

// Sample lines: "- U01 + customers + … → "English" / « Français » · *France:* « France »"
const SAMPLE_LINE = /^- ([URODSCT]\d\d|[A-Z]{2}\d{1,2})(?= )(.*)$/;
function readSamples(lines, where) {
  for (const l of lines.filter((x) => SAMPLE_LINE.test(x))) {
    const [, card, rest] = l.match(SAMPLE_LINE);
    const m = rest.match(/^(.*?) → "(.+)" \/ « (.+?) »(?: · \*France:\* « (.+) »)?$/);
    if (!m) {
      fail(where, `cannot read sample "${l}"`);
      continue;
    }
    const chipsPart = m[1].trim();
    samples.push({
      card,
      chips: chipsPart === 'with no chip' ? [] : chipsPart.replace(/^\+ /, '').split(' + '),
      en: polish(m[2]),
      frCA: polish(m[3]),
      ...(m[4] ? { frFR: polish(m[4]) } : {}),
    });
  }
}

for (const [deckId, start] of DECKS) {
  const lines = block(start);
  const heading = lines[0].replace(/^### 8\.\d /, '');
  const tileLine = lines.find((l) => l.startsWith('**Tile:**')) ?? '';
  const tile =
    deckId === 'universal'
      ? both(tileLine.match(/^\*\*Tile:\*\* (.+?)\. /)[1].replace(' · ', ' / '), deckId)
      : both(heading.replace(' · ', ' / '), deckId);
  const hint = tileLine.match(/Kind hint: ([a-z ]+)\./)?.[1];
  const kindHint = hint === 'paid job' ? 'paid' : hint === 'something else' ? 'other' : undefined;
  const ts = tables(lines);
  const cardTable = ts.find((t) => t.header[0] === 'ID' && t.header[1].startsWith('Card front'));
  const deckCards = readCards(cardTable.rows, deckId);
  readOutsideFamily(ts.find((t) => t.header[1]?.startsWith('Card outside the family')));
  readRows(ts);
  const roleTable = ts.find((t) => t.label?.startsWith('Roles'));
  const roles = (roleTable?.rows ?? []).map(([id, en, frCell]) => {
    const [ca, fra] = frCell.split(' · *France:* ');
    const [fCa, mCa] = ca.split(' · ');
    const [fFr, mFr] = fra ? fra.split(' · ') : [fCa, mCa];
    if (!mCa) fail(id, 'role needs a feminine and a masculine form');
    return { id, en: polish(en), fr: { f: frOf(polish(fCa), polish(fFr)), m: frOf(polish(mCa ?? ''), polish(mFr ?? '')) } };
  });
  const sceneTable = ts.find((t) => t.label?.startsWith('"I\'m stuck"'));
  const scenes = (sceneTable?.rows ?? []).map(([title, list]) => ({ title: both(title, `${deckId} scene`), cards: list.split(', ') }));
  decks.push({ id: deckId, tile, ...(kindHint ? { kindHint } : {}), cards: deckCards, roles, scenes });
  readSamples(lines, deckId);
}

// ---------- section 8.7: role kits ----------

const kits = [];
const canDo = [];
{
  const lines = block('### 8.7 ');
  const ts = tables(lines);
  const list = (cell) => cell.split(', ').map((x) => x.trim()).filter(Boolean);
  const kitRows = ts.find((t) => t.header[1].startsWith('Name')).rows;
  // A kit's own cards belong to its world, so naming a role after sorting still works (match.ts). Shared T cards: digital.
  const worldOf = new Map(kitRows.flatMap(([, , , first, , , world]) => list(first).filter((c) => !c.startsWith('T')).map((c) => [c.slice(0, 2), world])));
  for (const row of ts.find((t) => t.header[0] === 'ID').rows) readCards([row], worldOf.get(row[0].slice(0, 2)) ?? 'digital');
  readRows(ts);
  // "k.apis (DV1 DV3)": a topic, and the cards that use it.
  const topic = (cell, where) => {
    const m = cell.match(/^(k\.[a-z-]+) \(([A-Z0-9 ]+)\)$/);
    if (!m) fail(where, `can't read topic "${cell}"`);
    return { skill: m?.[1] ?? '', usedIn: (m?.[2] ?? '').split(' ') };
  };
  const toolRows = ts.find((t) => t.header[1].startsWith('Tool group')).rows;
  const topicRows = ts.find((t) => t.header[1].startsWith('Topic group')).rows;
  const abilityRows = ts.find((t) => t.header[1].startsWith('Ability group'))?.rows ?? [];
  for (const [card, sentence, skill] of ts.find((t) => t.header[0] === 'Card').rows) canDo.push({ card, text: both(sentence, `what you can do, ${card}`), skill });
  const adRows = ts.find((t) => t.header[1] === 'In job ads').rows;
  const strengthRows = ts.find((t) => t.header[1] === 'Shown first').rows;
  const specialtyRows = ts.find((t) => t.header[0] === 'Specialty').rows;
  const specialty = ([id, roleCell, en, frCell, gloss, also, tools, topics, cardsFirst, scenariosCell, certsCell]) => {
    const [ca, fra] = frCell.split(' · *France:* ');
    const [fCa, mCa] = ca.split(' · ');
    const [fFr, mFr] = fra ? fra.split(' · ') : [fCa, mCa];
    if (!mCa) fail(`specialty ${id}`, 'needs a feminine and a masculine form');
    const roleIds = list(roleCell);
    const firstCards = cardsFirst ? list(cardsFirst) : [];
    const specScenarios = scenariosCell ? list(scenariosCell) : [];
    const specCerts = certsCell ? list(certsCell) : [];
    return {
      id,
      role: roleIds[0] ?? '',
      ...(roleIds.length > 1 ? { alsoRoles: roleIds.slice(1) } : {}),
      en: polish(en),
      fr: { f: frOf(polish(fCa), polish(fFr)), m: frOf(polish(mCa ?? ''), polish(mFr ?? '')) },
      gloss: both(gloss, `specialty ${id}`),
      also: list(also),
      tools: list(tools),
      topics: list(topics),
      ...(firstCards.length ? { cards: firstCards } : {}),
      ...(specScenarios.length ? { scenarios: specScenarios } : {}),
      ...(specCerts.length ? { certs: specCerts } : {}),
    };
  };
  for (const [id, name, roles, first, more, situations, world] of kitRows) {
    const canDoGroups = abilityRows.filter((r) => r[0] === id).map(([, group, ids]) => ({ name: both(group, `kit ${id} abilities`), cards: list(ids) }));
    kits.push({
      id,
      name: both(name, `kit ${id}`),
      world,
      roles: list(roles),
      cards: list(first),
      more: list(more),
      ...(canDoGroups.length ? { canDoGroups } : {}),
      tools: toolRows.filter((r) => r[0] === id).map(([, group, ids]) => ({ name: both(group, `kit ${id} tools`), skills: list(ids) })),
      inAds: Object.fromEntries(adRows.filter((r) => list(roles).includes(r[0])).map(([role, ids]) => [role, list(ids)])),
      specialties: specialtyRows.filter((r) => list(r[1]).some((roleId) => list(roles).includes(roleId))).map(specialty),
      topics: topicRows.filter((r) => r[0] === id).map(([, group, ids]) => ({ name: both(group, `kit ${id} topics`), skills: list(ids).map((c) => topic(c, `kit ${id}`).skill) })),
      knowledge: topicRows.filter((r) => r[0] === id).flatMap(([, , ids]) => list(ids).map((c) => topic(c, `kit ${id}`))),
      scenarios: list(situations),
      strengths: list(strengthRows.find((r) => r[0] === id)?.[1] ?? ''),
    });
  }
  for (const [role] of adRows) if (!kits.some((k) => k.roles.includes(role))) fail('often in job ads', `no kit has the role ${role}`);
  for (const [id, roleCell] of specialtyRows) for (const role of list(roleCell)) if (!kits.some((k) => k.roles.includes(role))) fail(`specialty ${id}`, `no kit has the role ${role}`);
  for (const [kitId] of [...toolRows, ...topicRows, ...abilityRows]) if (!kits.some((k) => k.id === kitId)) fail('kit tools and topics', `unknown kit ${kitId}`);
  readSamples(lines, 'kits');
}

// ---------- section 8.8: first cards for each type of work ----------

const worldCards = {};
{
  const lines = block('### 8.8 ');
  const ts = tables(lines);
  const places = ts.find((t) => t.header[0] === 'Type of work').rows;
  // A new card belongs to the deck of the first type of work that has it.
  for (const row of ts.find((t) => t.header[0] === 'ID').rows) {
    const place = places.find(([, , ids]) => ids.split(', ').includes(row[0]));
    if (!place) fail(row[0], 'in no type of work');
    else readCards([row], place[1]);
  }
  readRows(ts);
  readSamples(lines, 'types of work');
  for (const [id, , ids] of places) worldCards[id] = ids.split(', ');
}

// ---------- section 9.1: superpower scenarios ----------


const scenarioLines = block('### 9.1 ');
const [scenarioTable, scenarioDeckTable] = tables(scenarioLines);
const scenarios = scenarioTable.rows.map(([id, prompt, options]) => ({
  id,
  prompt: both(prompt, id),
  options: options.split(' · ').map((o, i) => {
    const [textPart, skill] = o.split(' → ');
    return { id: `o${i + 1}`, text: both(textPart, `${id} option`), skill };
  }),
}));
const scenariosByDeck = Object.fromEntries(
  scenarioDeckTable.rows.map(([deck, list]) => [deck === 'universal or none' ? 'universal' : deck, list.split(', ')]),
);

// ---------- section 10: skills ----------

const skills = [];
const skillGroups = [];
{
  const [softTable, proofTable] = tables(block('### 10.1 '));
  const proofsById = new Map();
  for (const [id, cell] of proofTable?.rows ?? []) {
    const items = cell.split(' · ').map((part) => {
      const m = part.match(/^([a-z0-9-]+): (.+)$/);
      if (!m) fail(`${id} proof`, `cannot read "${part}"`);
      return { id: m?.[1] ?? '', text: both(m?.[2] ?? '', `${id} proof`) };
    });
    proofsById.set(id, items);
  }
  for (const [id, en, frCell, sentence] of softTable.rows) {
    const proofs = proofsById.get(id);
    skills.push({ id, name: { en: polish(en), fr: fr(frCell, id) }, proper: false, says: both(sentence, id), ...(proofs ? { proofs } : {}) });
  }
}
{
  let group = null;
  for (const [groupCell, idCell, en, frCell] of tables(block('### 10.2 '))[0].rows) {
    if (groupCell) {
      const name = both(groupCell, 'skill group');
      group = `g${skillGroups.length + 1}`;
      skillGroups.push({ id: group, name });
    }
    const proper = idCell.includes('✱');
    const id = idCell.replace('✱', '').trim();
    skills.push({ id, group, name: { en: polish(en), fr: fr(frCell, id) }, proper });
  }
}
for (const [id, en, frCell] of tables(block('### 10.5 '))[0].rows) {
  skills.push({ id, name: { en: polish(en), fr: fr(frCell, id) }, proper: false });
}
// More tools for the role kits: no group, so S3.4 never lists them outside a kit.
const [moreTools, otherNames] = tables(block('### 10.6 '));
for (const [idCell, en, frCell] of moreTools.rows) {
  const id = idCell.replace('✱', '').trim();
  skills.push({ id, name: { en: polish(en), fr: fr(frCell, id) }, proper: idCell.includes('✱') });
}
for (const [id, names] of otherNames.rows) {
  const skill = skills.find((s) => s.id === id);
  if (skill) skill.also = names.split(', ');
  else fail('other names', `unknown skill ${id}`);
}
const worldGroups = Object.fromEntries(
  tables(block('### 10.2 '))[1].rows.map(([world, names]) => [
    world,
    names.split(', ').map((name) => {
      const group = skillGroups.find((g) => g.name.en === name);
      if (!group) fail('groups for each world', `unknown group ${name}`);
      return group?.id;
    }),
  ]),
);
const ladderTools = tables(block('### 10.3 '))[0].rows.map(([choice, onCv]) => ({ choice: both(choice, 'ladder'), onCv }));
const skillLabels = Object.fromEntries(
  tables(block('### 10.4 '))[0].rows.map(([group, en, frText]) => [{ 'Hard skills': 'hard', Knowledge: 'knowledge', 'Soft skills': 'soft' }[group], { en: polish(en), fr: polish(frText) }]),
);

// ---------- sections 11 to 13 ----------

const MARKETS = { Canada: 'CA', 'United States': 'US', France: 'FR', 'Somewhere else': 'OTHER' };
function marketList(start) {
  let market = null;
  const t = tables(block(start)).find((x) => x.header[0] === 'Market');
  return t.rows.map(([marketCell, id, en, frCell]) => {
    if (marketCell) market = MARKETS[marketCell];
    if (!market) fail(id, `unknown market "${marketCell}"`);
    return { id, market, name: { en: polish(en), fr: fr(frCell, id) } };
  });
}
const education = marketList('## 11. ');
const educationStatus = (() => {
  const line = block('## 11. ').find((l) => l.startsWith('**Status lines:**')) ?? '';
  return line;
})();
const certificates = (() => {
  let market = null;
  return tables(block('## 13. '))
    .find((x) => x.header[0] === 'Market')
    .rows.map(([marketCell, id, en, frCell, forCell]) => {
      if (marketCell) market = marketCell === 'Every country' ? 'ALL' : MARKETS[marketCell];
      if (!market) fail(id, `unknown market "${marketCell}"`);
      const roles = (forCell ?? '').split(',').map((r) => r.trim()).filter(Boolean);
      if (!roles.length) fail(id, 'for nobody');
      return { id, market, name: { en: polish(en), fr: fr(frCell, id) }, basic: roles.includes('basic'), roles: roles.filter((r) => r !== 'basic') };
    });
})();

const languageLines = block('## 12. ');
const namesLine = languageLines.find((l) => l.startsWith('**Names:**')) ?? '';
const slug = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const languages = namesLine
  .replace('**Names:** ', '')
  .replace(/\.$/, '')
  .split(' · ')
  .map((pair) => {
    const name = both(pair, 'language');
    return { code: slug(name.en) === 'other' ? 'other' : slug(name.en), name };
  });
const languageLadder = tables(languageLines)[0].rows.map(([choice, onCv]) => ({ choice: both(choice, 'language ladder'), onCv: both(onCv, 'language ladder') }));

// ---------- section 14: intro ----------

const introTables = tables(block('## 14. '));
const introFields = Object.fromEntries(
  introTables[0].rows.map(([deck, enCell, frCell]) => {
    // A trailing review note such as *(changed at CP4: …)* is not part of the wording.
    const [enField, enWhere] = enCell.replace(/\s*\*\([^)]*\)\*\s*$/, '').split(' / ');
    const [frCa, frFra] = frCell.split(' · *France:* ');
    // French: "field / where", with an optional France field before the "/".
    const [frField, frWhere] = (frFra ? frCa : frCell).split(' / ');
    const frFraField = frFra ? frFra.split(' / ')[0] : null;
    const frWhereAll = frFra ? frFra.split(' / ')[1] : null;
    return [
      deck.replace(' (role kit)', '').replace(' (specialty)', ''),
      {
        field: { en: polish(enField), fr: frOf(polish(frField), frFraField && polish(frFraField)) },
        where: { en: polish(enWhere), fr: polish(frWhere ?? frWhereAll ?? '') },
      },
    ];
  }),
);
const introDurations = introTables[1].rows.map(([labelCell, en, frText], i) => ({
  id: ['lt1', 'y1to2', 'gt3', 'gt5', 'gt8', 'gt10'][i],
  label: both(labelCell, 'duration'),
  text: { en: polish(en), fr: polish(frText) },
}));
const introGoals = introTables[2].rows.map(([id, en, frCell]) => ({ id, text: { en: polish(en), fr: fr(frCell, id) } }));
/** What someone still studying is called, by education level. */
const introStudents = Object.fromEntries(
  introTables[3].rows.flatMap(([id, levels, en, frCell]) => levels.split(',').map((level) => [level.trim(), { en: polish(en), fr: fr(frCell, id) }])),
);
for (const level of education) if (!introStudents[level.id]) fail(level.id, 'no "studying now" wording in section 14');
const introPatterns = Object.fromEntries(introTables[4].rows.map(([id, en, frText]) => [id, { en: polish(en), fr: polish(frText) }]));

// ---------- sections 15 to 17 ----------

const checklist = tables(block('## 15. '))[0].rows.map(([id, en, frCell, todoEn, todoFr, doEn, doFr, opens]) => ({
  id,
  text: { en: polish(en), fr: fr(frCell, id) },
  ...(todoEn ? { todo: { en: polish(todoEn), fr: fr(todoFr, id) }, action: { en: polish(doEn), fr: fr(doFr, id) } } : {}),
  opens,
}));
const credits = tables(block('## 16. '))[0].rows.map(([en, frText]) => ({ en: polish(en), fr: polish(frText) }));
const checkWords = Object.fromEntries(
  // spell_en and spell_fr are for scripts/spelling.mjs.
  tables(block('## 17. '))[1].rows.filter(([id]) => !id.startsWith('spell_')).map(([id, words]) => [id, words.split(',').map((w) => w.trim().toLocaleLowerCase('fr'))]),
);
for (const id of ['playful_email', 'title_en', 'title_fr']) if (!checkWords[id]?.length) throw new Error(`content: word list ${id} is missing`);
const cvWords = Object.fromEntries(tables(block('## 17. '))[0].rows.map(([key, en, frCell]) => [key, { en: polish(en), fr: fr(frCell, key) }]));

// ---------- checks the script can do on its own ----------

const cardIds = new Set(cards.map((c) => c.id));
const skillIds = new Set(skills.map((s) => s.id));
if (skillIds.size !== skills.length) fail('skills', 'the same ID is used twice');
for (const d of decks) if (!worldGroups[d.id]) fail('groups for each world', `no groups for ${d.id}`);
for (const c of cards) {
  for (const r of [...c.rows, ...(c.outsideFamily?.rows ?? [])]) if (!rows[r]) fail(c.id, `unknown row ${r}`);
  for (const s of c.skills) if (!skillIds.has(s)) fail(c.id, `unknown skill ${s}`);
}
for (const r of Object.values(rows)) for (const ch of r.chips) for (const s of ch.skills) if (!skillIds.has(s)) fail(`${r.id}.${ch.id}`, `unknown skill ${s}`);
for (const d of decks) for (const sc of d.scenes) for (const id of sc.cards) if (!cardIds.has(id)) fail(d.id, `scene names unknown card ${id}`);
for (const sc of scenarios) for (const o of sc.options) if (!skillIds.has(o.skill)) fail(sc.id, `unknown skill ${o.skill}`);
for (const [w, ids] of Object.entries(worldCards)) for (const id of ids) if (!cardIds.has(id)) fail(`type of work ${w}`, `unknown card ${id}`);
for (const k of kits) {
  if (!introFields[k.id]) fail(`kit ${k.id}`, 'no intro wording in section 14');
  for (const id of [...k.cards, ...k.more, ...k.knowledge.flatMap((x) => x.usedIn)]) if (!cardIds.has(id)) fail(`kit ${k.id}`, `unknown card ${id}`);
  for (const id of [...k.tools.flatMap((g) => g.skills), ...k.knowledge.map((x) => x.skill)]) if (!skillIds.has(id)) fail(`kit ${k.id}`, `unknown skill ${id}`);
  for (const id of Object.values(k.inAds).flat()) if (!k.tools.some((g) => g.skills.includes(id))) fail(`kit ${k.id}`, `${id} is often in job ads but not among its tools`);
  for (const x of k.specialties) {
    for (const id of x.tools) if (!k.tools.some((g) => g.skills.includes(id))) fail(`specialty ${x.id}`, `${id} is not among the kit's tools`);
    for (const id of x.topics) if (!k.knowledge.some((g) => g.skill === id)) fail(`specialty ${x.id}`, `${id} is not among the kit's topics`);
    for (const id of x.scenarios ?? []) if (!scenarios.some((s) => s.id === id)) fail(`specialty ${x.id}`, `unknown situation ${id}`);
    for (const id of x.certs ?? []) if (!certificates.some((c) => c.id === id)) fail(`specialty ${x.id}`, `unknown certificate ${id}`);
  }
  for (const id of k.strengths) if (!skillIds.has(id)) fail(`kit ${k.id}`, `unknown skill ${id}`);
  for (const id of [...k.cards, ...k.more]) if (!canDo.some((c) => c.card === id)) fail(`kit ${k.id}`, `no "I can" sentence for ${id}`);
  for (const id of k.scenarios) if (!scenarios.some((s) => s.id === id)) fail(`kit ${k.id}`, `unknown situation ${id}`);
}

for (const c of canDo) {
  const card = cards.find((x) => x.id === c.card);
  if (!card) fail('what you can do', `unknown card ${c.card}`);
  else if (!card.skills.includes(c.skill)) fail(`what you can do, ${c.card}`, `the card does not show ${c.skill}`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

// ---------- write ----------

mkdirSync(OUT, { recursive: true });
const header = '// Generated by scripts/bible-to-content.mjs from docs/03-content-bible.md. Do not edit: edit the bible.\n';
// Section 0.4: Canadian word → American word (R-105).
const usWords = Object.fromEntries(tables(block('### 0.4 ')).find((t) => t.header[0] === 'Here').rows);

const write = (file, body) => writeFileSync(`${OUT}/${file}`, `${header}${body}`);
const json = (v) => JSON.stringify(v, null, 2);

write(
  'decks.ts',
  `import type { Card, ChipRow, Deck } from '../types';\n\n` +
    `export const rows: Record<string, ChipRow> = ${json(rows)};\n\n` +
    `export const cards: Card[] = ${json(cards)};\n\n` +
    `export const decks: Deck[] = ${json(decks)};\n\n` +
    `/** The first cards for a type of work picked at S2.2, before its deck (R-111). */\n` +
    `export const worldCards: Partial<Record<string, string[]>> = ${json(worldCards)};\n`,
);
write('us-words.ts', `export const usWords: Record<string, string> = ${json(usWords)};\n`);
write('kits.ts', `import type { CanDo, Kit } from '../types';\n\nexport const kits: Kit[] = ${json(kits)};\n\nexport const canDo: CanDo[] = ${json(canDo)};\n`);
write(
  'skills.ts',
  `import type { Scenario, Skill, SkillGroup, T } from '../types';\n\n` +
    `export const skills: Skill[] = ${json(skills)};\n\n` +
    `export const skillGroups: SkillGroup[] = ${json(skillGroups)};\n\n` +
    `export const worldGroups: Record<string, string[]> = ${json(worldGroups)};\n\n` +
    `export const scenarios: Scenario[] = ${json(scenarios)};\n\n` +
    `export const scenariosByDeck: Record<string, string[]> = ${json(scenariosByDeck)};\n\n` +
    `export const toolLadder: Array<{ choice: T; onCv: string }> = ${json(ladderTools)};\n\n` +
    `export const skillLabels: Record<'hard' | 'knowledge' | 'soft', T> = ${json(skillLabels)};\n`,
);
write(
  'lists.ts',
  `import type { Certificate, LanguageName, MarketItem, T } from '../types';\n\n` +
    `export const education: MarketItem[] = ${json(education)};\n\n` +
    `export const educationStatusNote = ${json(educationStatus)};\n\n` +
    `export const certificates: Certificate[] = ${json(certificates)};\n\n` +
    `export const languages: LanguageName[] = ${json(languages)};\n\n` +
    `export const languageLadder: Array<{ choice: T; onCv: T }> = ${json(languageLadder)};\n\n` +
    `export const introFields: Record<string, { field: T; where: T }> = ${json(introFields)};\n\n` +
    `export const introDurations: Array<{ id: string; label: T; text: T }> = ${json(introDurations)};\n\n` +
    `export const introGoals: Array<{ id: string; text: T }> = ${json(introGoals)};\n\n` +
    `export const introStudents: Record<string, T> = ${json(introStudents)};\n\n` +
    `export const introPatterns: Record<'titleYears' | 'titlePlace' | 'titleFor' | 'title' | 'student' | 'field' | 'example' | 'skills' | 'goal', T> = ${json(introPatterns)};\n\n` +
    `export const checklist: Array<{ id: string; text: T; todo?: T; action?: T; opens: string }> = ${json(checklist)};\n\n` +
    `export const credits: T[] = ${json(credits)};\n\n` +
    `export const cvWords: Record<string, T> = ${json(cvWords)};\n\n` +
    `export const checkWords: Record<'playful_email' | 'title_en' | 'title_fr', string[]> = ${json(checkWords)};\n`,
);
write('samples.ts', `export const samples: Array<{ card: string; chips: string[]; en: string; frCA: string; frFR?: string }> = ${json(samples)};\n`);

console.log(
  `content: ${cards.length} cards, ${Object.keys(rows).length} chip rows, ${decks.length} decks, ` +
    `${decks.reduce((n, d) => n + d.roles.length, 0)} roles, ${decks.reduce((n, d) => n + d.scenes.length, 0)} scenes, ` +
    `${skills.length} skills, ${scenarios.length} scenarios, ${kits.length} role kits, ${samples.length} sample lines`,
);
