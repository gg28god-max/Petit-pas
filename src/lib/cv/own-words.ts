import type { Lang } from '@/content/types';

// The words the person wrote in place of ours (R-126): one text for each CV language. Without one, the text is built from their choices.

export type OwnWords = Partial<Record<Lang, string>>;

export const ownWords = (own: OwnWords | undefined, lang: Lang): string | undefined => own?.[lang]?.trim() || undefined;

/** Saves what was typed. Nothing typed, or the suggested text itself, means the suggestion again. */
export function writeOwn(target: { own?: OwnWords }, lang: Lang, text: string, suggestion: string): void {
  const own = { ...target.own };
  // A CV line is one paragraph: a pasted line break becomes a space.
  const clean = text.replace(/\s*[\r\n]+\s*/g, ' ');
  if (!clean.trim() || clean.trim() === suggestion) delete own[lang];
  else own[lang] = clean;
  if (Object.keys(own).length) target.own = own;
  else delete target.own;
}
