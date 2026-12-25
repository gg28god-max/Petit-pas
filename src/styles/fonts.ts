import { Architects_Daughter, Archivo, Atkinson_Hyperlegible_Next, Figtree, Fredoka, Nunito } from 'next/font/google';

// next/font downloads the files at build time and serves them from our own site,
// so visitors never contact Google (PRD R-62). Only the fonts the app uses are preloaded.

// Discord look (22 Dec 2026). Discord's own fonts (ABC Ginto Nord, gg sans) are not free to use, so:
// Archivo at its widest (wdth 125), extra bold and italic stands in for Ginto Nord in titles,
// and Figtree stands in for gg sans in text.
export const archivo = Archivo({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-archivo',
  style: ['normal', 'italic'],
  axes: ['wdth'],
  display: 'swap',
});

export const figtree = Figtree({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-figtree',
  display: 'swap',
});

// The CP3 options, kept for the /lab comparison only. Not preloaded: fetched only if used.
export const nunito = Nunito({ subsets: ['latin', 'latin-ext'], variable: '--font-nunito', display: 'swap', preload: false });
export const fredoka = Fredoka({ subsets: ['latin', 'latin-ext'], variable: '--font-fredoka', display: 'swap', preload: false });
export const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-atkinson',
  display: 'swap',
  preload: false,
  // next/font has no size-matched fallback for this family yet, so skip it instead of warning.
  adjustFontFallback: false,
});

export const architects = Architects_Daughter({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-architects',
  display: 'swap',
});

export const fontVariables = [archivo.variable, figtree.variable, architects.variable, nunito.variable, fredoka.variable, atkinson.variable].join(' ');
