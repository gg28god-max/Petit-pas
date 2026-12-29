// The PDF has real, selectable text (R-52, CLAUDE.md "Never: html2canvas"). We build it the same way the
// app does, read it back with pdfjs, and check the words, the page count and the glyphs.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { describe, expect, it } from 'vitest';
import { makePdf } from '@/lib/cv/pdf';
import { toCvView, toPlainText } from '@/lib/cv/view';
import { kits } from '@/content/generated/kits';
import { bestMax } from '@/lib/skills/best';
import { chosenSkills } from '@/lib/skills/infer';
import { CvState } from '@/store/schema';

const PUBLIC = fileURLToPath(new URL('../../public', import.meta.url)).replace(/[\\/]$/, '');
const walkthrough = () => CvState.parse(JSON.parse(readFileSync(new URL('../fixtures/walkthrough.json', import.meta.url), 'utf8')));

async function textOf(blob: Blob) {
  const doc = await getDocument({ data: new Uint8Array(await blob.arrayBuffer()), useSystemFonts: false }).promise;
  const pages: string[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const content = await (await doc.getPage(n)).getTextContent();
    pages.push(content.items.map((i) => ('str' in i ? i.str + (i.hasEOL ? '\n' : '') : '')).join(''));
  }
  return { pages, meta: await doc.getMetadata() };
}

describe('PDF', () => {
  for (const lang of ['en', 'fr'] as const) {
    it(`has selectable ${lang === 'en' ? 'English' : 'French'} text that matches the CV, on one page`, async () => {
      const view = toCvView(walkthrough(), lang, 'CA');
      const { blob, pages } = await makePdf(view, PUBLIC);
      const { pages: text, meta } = await textOf(blob);
      expect(pages).toBe(1);
      expect(text).toHaveLength(1);
      // The plain-text copy writes the name and headings in capitals; the PDF does not.
      const all = text.join('\n').replace(/\s+/g, ' ').toLocaleLowerCase(lang);
      // Every line of the plain-text copy is in the PDF, letter for letter.
      for (const line of toPlainText(view).split('\n')) {
        const clean = line.replace(/^[-•] /, '').replace(/\s+/g, ' ').trim().toLocaleLowerCase(lang);
        if (clean) expect(all).toContain(clean);
      }
      expect((meta.info as { Language?: string }).Language).toBe(view.langTag);
    }, 30_000);
  }

  // The numbers of R-78 were 6 tools and 3 topics for everyone. The new ones must never cost a page.
  for (const lang of ['en', 'fr'] as const)
    it(`a full skills section takes no more pages than the old 12 skills did (${lang})`, async () => {
      const ux = kits.find((k) => k.id === 'ux')!;
      const pagesWith = async (jobs: number, room?: [number, number]) => {
        const state = walkthrough();
        state.experiences = Array.from({ length: jobs }, (_, i) => ({ ...state.experiences[0]!, id: `job${i}` }));
        const [tools, topics] = room ?? [bestMax(state, 'tools'), bestMax(state, 'topics')];
        const ids = [...ux.tools.flatMap((g) => g.skills).slice(0, tools), ...ux.topics.flatMap((g) => g.skills).slice(0, topics), 's.teamwork', 's.patience', 's.customer-service'];
        state.skills = ids.map((skillId, order) => ({ skillId, status: 'added' as const, order }));
        expect(chosenSkills(state)).toEqual(ids);
        return (await makePdf(toCvView(state, lang, 'CA'), PUBLIC)).pages;
      };
      for (const jobs of [1, 2, 3, 4]) expect(await pagesWith(jobs), `${jobs} jobs`).toBe(await pagesWith(jobs, [6, 3]));
      expect(await pagesWith(1)).toBe(1);
      expect(await pagesWith(2)).toBe(1);
    }, 30_000);

  it('keeps French letters, curly apostrophes and "fi" as real characters (no ligatures, no missing glyphs)', async () => {
    const state = walkthrough();
    state.contact.name = 'Éloïse Côté-Œuvrard';
    const view = toCvView(state, 'fr', 'CA');
    const { blob } = await makePdf(view, PUBLIC);
    const all = (await textOf(blob)).pages.join('\n');
    expect(all).toContain('Éloïse Côté-Œuvrard');
    expect(all).toContain('’');
    expect(all).not.toMatch(/[\uFB00-\uFB06]/);
    expect(all).not.toContain('\uFFFD');
  }, 30_000);
});
