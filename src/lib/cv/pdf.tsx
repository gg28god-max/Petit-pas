// The PDF (SDD section 12.1, R-52 to R-57): real, selectable text from @react-pdf/renderer.
// Never a screenshot. This file is loaded on demand, so the first page load never pays for it.
import { Document, Font, Link, Page, pdf, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvView } from './view';

const INK = '#2B2140';
const MUTED = '#6B6080';
const RULE = '#8C81A3';

let fontsReady = false;
function registerFonts(origin: string) {
  if (fontsReady) return;
  // Inter (SIL Open Font License), embedded in the PDF. Served from our own site (R-62).
  Font.register({
    family: 'Inter',
    fonts: [
      { src: `${origin}/fonts/Inter-Regular.woff`, fontWeight: 400 },
      { src: `${origin}/fonts/Inter-SemiBold.woff`, fontWeight: 600 },
    ],
  });
  // No word splitting at line ends (R-53).
  Font.registerHyphenationCallback((word) => [word]);
  fontsReady = true;
}

// Line spacing is given in points: react-pdf reads a bare number like 1.35 as a much larger gap.
const LINE = '14pt';

const s = StyleSheet.create({
  // Ligatures off, so "fi", "fl" and "ff" stay as plain letters for job-site software (SDD 12.3).
  page: { paddingVertical: 54, paddingHorizontal: 54, fontFamily: 'Inter', fontSize: 10.5, color: INK, fontFeatureSettings: { liga: false, clig: false } },
  name: { fontSize: 22, fontWeight: 600, marginBottom: 4 },
  contact: { fontSize: 10, color: MUTED },
  links: { fontSize: 10, color: MUTED, marginTop: 2 },
  link: { color: MUTED, textDecoration: 'none' },
  heading: { fontSize: 13, fontWeight: 600, marginTop: 14, paddingBottom: 3, marginBottom: 6, borderBottomWidth: 0.75, borderBottomColor: RULE },
  entry: { marginBottom: 8 },
  title: { fontSize: 11, fontWeight: 600 },
  subtitle: { fontSize: 10, color: MUTED, marginBottom: 3 },
  bulletRow: { flexDirection: 'row', lineHeight: LINE },
  bullet: { width: 12 },
  bulletText: { flex: 1 },
  line: { lineHeight: LINE, marginBottom: 2 },
  // A CV a few lines too long: smaller margins, same text size (R-123).
  pageTight: { paddingVertical: 36 },
  headingTight: { marginTop: 9, marginBottom: 4 },
  entryTight: { marginBottom: 6 },
});

function CvDocument({ view, tight, onPages }: { view: CvView; tight: boolean; onPages: (n: number) => void }) {
  return (
    <Document
      title={view.name ? `${view.name} – ${view.doc}` : view.doc}
      author={view.name || undefined}
      subject={view.doc}
      creator="Petit Pas"
      producer="Petit Pas"
      language={view.langTag}
    >
      <Page size={view.paper} style={tight ? [s.page, s.pageTight] : s.page}>
        {/* Contact details sit in the page body, never in a header or footer (R-52). */}
        {view.name ? <Text style={s.name}>{view.name}</Text> : null}
        {view.contactLine ? <Text style={s.contact}>{view.contactLine}</Text> : null}
        {view.links.length ? (
          <Text style={s.links}>
            {view.links.map((l, i) => (
              <Text key={l.id}>
                {i > 0 ? ' | ' : ''}
                <Link src={l.href} style={s.link}>
                  {l.text}
                </Link>
              </Text>
            ))}
          </Text>
        ) : null}
        {view.sections.map((section) => {
          const items = [
            ...section.lines.map((line) => (
              <Text key={line.key} style={s.line}>
                {line.text}
              </Text>
            )),
            ...section.entries.map((entry, i) => (
              <View key={entry.key} style={i === section.entries.length - 1 ? undefined : tight ? s.entryTight : s.entry} wrap={entry.bullets.length > 4}>
                {entry.title ? <Text style={s.title}>{entry.title}</Text> : null}
                {entry.subtitle ? <Text style={s.subtitle}>{entry.subtitle}</Text> : null}
                {entry.bullets.map((b) => (
                  <View key={b.key} style={s.bulletRow}>
                    <Text style={s.bullet}>•</Text>
                    <Text style={s.bulletText}>{b.text}</Text>
                  </View>
                ))}
              </View>
            )),
          ];
          return (
            <View key={section.id}>
              {/* A heading never sits alone at the bottom of a page: it stays with its first item. */}
              <View wrap={false}>
                <Text style={tight ? [s.heading, s.headingTight] : s.heading}>{section.heading}</Text>
                {items[0]}
              </View>
              {items.slice(1)}
            </View>
          );
        })}
        {/* Reports the page count after layout (R-57). It prints nothing. */}
        <Text
          fixed
          style={{ position: 'absolute', bottom: 0, left: 0, fontSize: 1, color: '#FFFFFF' }}
          render={({ totalPages }) => {
            onPages(totalPages ?? 1);
            return '';
          }}
        />
      </Page>
    </Document>
  );
}

/** Builds the PDF from the CV model. Returns the file and its page count. Margins get smaller only when that saves a page. */
export async function makePdf(view: CvView, origin: string): Promise<{ blob: Blob; pages: number }> {
  registerFonts(origin);
  const build = async (tight: boolean) => {
    let pages = 1;
    const blob = await pdf(<CvDocument view={view} tight={tight} onPages={(n) => (pages = n)} />).toBlob();
    return { blob, pages };
  };
  const normal = await build(false);
  if (normal.pages === 1) return normal;
  const tight = await build(true);
  return tight.pages < normal.pages ? tight : normal;
}
