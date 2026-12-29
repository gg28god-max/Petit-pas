// Copies UI words from the content bible into messages/en.json and messages/fr.json.
// The bible (docs/03-content-bible.md) is the source of truth for every word (CLAUDE.md).
// Run: npm run messages
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { americanizer } from '../src/lib/us-english.mjs';

const BIBLE = 'docs/03-content-bible.md';

// Which bible tables become which message groups.
const SOURCES = [
  { section: '2', label: null, ns: 'folio', key: (c) => slug(c[0]), en: 2, fr: 3, mood: 1 },
  { section: '3', label: null, ns: 'common', key: (c) => c[0], en: 1, fr: 2 },
  { section: '3', label: 'Notices', ns: 'notices', key: (c) => c[0], en: 1, fr: 2 },
  { section: '3', label: 'Page titles and app frame', ns: 'app', key: (c) => c[0], en: 1, fr: 2 },
  { section: '3', label: 'Journey words', ns: 'journey', key: (c) => c[0], en: 1, fr: 2 },
  { section: '3', label: 'Roadmap details', ns: 'road', key: (c) => c[0], en: 1, fr: 2 },
  { section: '3', label: 'Roadmap, one level deeper', ns: 'road_more', key: (c) => c[0], en: 1, fr: 2 },
  // Stage questions: "English / Français" in one cell. Keys use _ for the dot (S2.5 → S2_5).
  { section: '4', label: null, ns: 'questions', key: stepKey, both: 1 },
  { section: '6', label: null, ns: 'questions', key: stepKey, both: 1, append: true },
  { section: '9', label: null, sub: '9.2', ns: 'questions', key: stepKey, both: 1, append: true },
];

function stepKey(cells) {
  return cells[0].replace('.', '_');
}

const NBSP = '\u00A0';

function slug(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

function splitRow(row) {
  return row
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((c) => c.trim().replace(/\\\|/g, '|'));
}

function readTables(markdown) {
  const tables = [];
  let section = null;
  let sub = null;
  let label = null;
  let current = null;
  for (const line of markdown.split('\n')) {
    const heading = line.match(/^## (\d+)\./);
    if (heading) {
      section = heading[1];
      sub = null;
      label = null;
    }
    const subheading = line.match(/^### (\d+\.\d+) /);
    if (subheading) {
      sub = subheading[1];
      label = null;
    }
    const bold = line.match(/^\*\*(.+?)\*\*(?: \(.*\))?$/);
    if (bold) label = bold[1];
    if (line.startsWith('|')) {
      if (!current) {
        current = { section, sub, label, rows: [] };
        tables.push(current);
      }
      if (!/^\|[\s|:-]+\|$/.test(line)) current.rows.push(splitRow(line));
    } else {
      current = null;
    }
  }
  return tables;
}

// Display polish shared by both languages: curly apostrophes and quotes, no markdown marks.
function polish(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/`/g, '')
    .replace(/'/g, '\u2019')
    .replace(/"([^"]*)"/g, '\u201C$1\u201D');
}

// French screen typography: one style for both markets (SDD section 11.3, Canada column).
function frenchScreen(text) {
  return text
    .replace(/ +:/g, `${NBSP}:`)
    .replace(/ +([?!;])/g, '$1')
    .replace(/« +/g, `«${NBSP}`)
    .replace(/ +»/g, `${NBSP}»`);
}

function placeholders(text) {
  // Top-level ICU arguments such as {n} or {n, plural, …}; plural branches are not arguments.
  const names = new Set();
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '{') {
      if (depth === 0) {
        const m = text.slice(i + 1).match(/^\s*(\w+)\s*[,}]/);
        if (m) names.add(m[1]);
      }
      depth++;
    } else if (text[i] === '}') depth--;
  }
  return [...names].sort().join(',');
}

const tables = readTables(readFileSync(BIBLE, 'utf8').replace(/\r\n/g, '\n'));
const american = americanizer(Object.fromEntries(tables.find((t) => t.section === '0' && t.sub === '0.4').rows.slice(1)));
const en = {};
const fr = {};
const moods = {};
const problems = [];

for (const source of SOURCES) {
  const table = tables.find(
    (t) => t.section === source.section && t.label === source.label && (!source.sub || t.sub === source.sub),
  );
  if (!table) {
    problems.push(`Table not found: section ${source.section}, ${source.label ?? 'first table'}`);
    continue;
  }
  if (!source.append || !en[source.ns]) {
    en[source.ns] = {};
    fr[source.ns] = {};
  }
  for (const cells of table.rows.slice(1)) {
    const key = source.key(cells);
    let enText = cells[source.en] ?? '';
    let frCell = cells[source.fr] ?? '';
    if (source.both !== undefined) {
      const both = cells[source.both] ?? '';
      const cut = both.indexOf(' / ');
      if (cut === -1) continue; // e.g. S0.1 points to another section
      enText = both.slice(0, cut);
      frCell = both.slice(cut + 3);
    }
    // A text can have its own American version, in either language (R-105).
    const [enBase, enUs] = enText.split(' · *United States:* ');
    const [frBase, frUs] = frCell.split(' · *United States:* ');
    enText = enBase;
    const [frCa, frFr] = frBase.split(' · *France:* ');
    if (!key || !enText || !frCa) {
      problems.push(`${source.ns}.${key}: missing English or French`);
      continue;
    }
    if (key in en[source.ns]) problems.push(`${source.ns}.${key}: duplicate key`);
    enText = enText.replace(/ †$/, '');
    en[source.ns][key] = polish(enText);
    fr[source.ns][key] = frenchScreen(polish(frCa));
    if (frFr) fr[source.ns][`${key}__FR`] = frenchScreen(polish(frFr));
    // English also takes the words of section 0.4. A language with nothing to change has no American version.
    const us = american(enUs ?? enText);
    if (us !== enText) en[source.ns][`${key}__US`] = polish(us);
    if (frUs) fr[source.ns][`${key}__US`] = frenchScreen(polish(frUs));
    for (const variant of [frCa, frFr, enUs, frUs].filter(Boolean)) {
      if (placeholders(enText) !== placeholders(variant)) {
        problems.push(`${source.ns}.${key}: placeholders differ between English and French`);
      }
    }
    if (source.mood !== undefined) moods[key] = cells[source.mood];
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

mkdirSync('messages', { recursive: true });
writeFileSync('messages/en.json', `${JSON.stringify(en, null, 2)}\n`);
writeFileSync('messages/fr.json', `${JSON.stringify(fr, null, 2)}\n`);

mkdirSync('src/content/generated', { recursive: true });
writeFileSync(
  'src/content/generated/folio-moods.ts',
  `// Generated by scripts/bible-to-messages.mjs from the content bible, section 2. Do not edit.\n` +
    `export const folioMoods = ${JSON.stringify(moods, null, 2)} as const;\n\n` +
    `export type FolioMoment = keyof typeof folioMoods;\n`,
);

const count = (o) => Object.values(o).reduce((n, group) => n + Object.keys(group).length, 0);
console.log(`messages: ${count(en)} English, ${count(fr)} French (including France and US variants)`);
