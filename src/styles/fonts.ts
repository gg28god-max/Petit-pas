import { Atkinson_Hyperlegible_Next, Fredoka, Nunito } from 'next/font/google';

// next/font downloads the files at build time and serves them from our own site,
// so visitors never contact Google (PRD R-62). Only the chosen fonts are preloaded.

export const nunito = Nunito({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-nunito',
  display: 'swap',
});

// Headings (proposed default at T-05: Fredoka headings, Nunito text).
export const fredoka = Fredoka({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-fredoka',
  display: 'swap',
});

// The third option in the T-05 comparison. Not preloaded: the browser only fetches it if used.
export const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-atkinson',
  display: 'swap',
  preload: false,
  // next/font has no size-matched fallback for this family yet, so skip it instead of warning.
  adjustFontFallback: false,
});

export const fontVariables = [nunito.variable, fredoka.variable, atkinson.variable].join(' ');
